import "./RealTimeChart.css";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { RechartsDevtools } from '@recharts/devtools';
import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { AppState } from "../../../Redux/AppState";
import { ChartValuesModel } from "../../../Models/RealTimeModel";
import { chartService } from "../../../Services/ChartService";
import { notify } from "../../../Utils/Notify";
import { Box, Typography } from "@mui/material";
import { coinSlice } from "../../../Redux/CoinSlice";
import { store } from "../../../Redux/Store";
import { coinService } from "../../../Services/CoinService";

type ChartDataPoint = {
    time: string;
    [coinSymbol: string]: string | number;
};

export default function RealTimeChart() {

    const selectedCoins = useSelector((state: AppState) => state.coinState.selectedCoins);
    const coins = useSelector((state: AppState) => state.coinState.coins);
    
    const [data, setData] = useState<ChartDataPoint[]>([]);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const dataHistoryRef = useRef<ChartDataPoint[]>([]);
    const cachedDataRef = useRef<ChartValuesModel | null>(null);
    const hasWarnedNoCoinsRef = useRef<boolean>(false);
    const hasWarnedRateLimitRef = useRef<boolean>(false);
    const hasAttemptedRestoreRef = useRef<boolean>(false);

    // Load coins if not already loaded
    useEffect(() => {
        if (coins.length === 0) {
            coinService.getAllCoins()
                .catch(() => {
                    // Error is already handled by CoinService with notify
                });
        }
    }, [coins.length]);

    // Restore selected coins from localStorage when coins become available
    useEffect(() => {
        if (coins.length > 0 && !hasAttemptedRestoreRef.current) {
            const action = coinSlice.actions.restoreSelectedCoins();
            store.dispatch(action);
            hasAttemptedRestoreRef.current = true;
        }
    }, [coins.length]);

    useEffect(() => {
        let isMounted = true;

        async function fetchAndSet() {
            // Wait for coins to be loaded before fetching
            if (coins.length === 0) {
                return; // Don't fetch yet, wait for coins to load
            }

            // On first run, give restoration a moment to complete if coins just loaded
            if (!hasAttemptedRestoreRef.current) {
                await new Promise(resolve => setTimeout(resolve, 200));
                hasAttemptedRestoreRef.current = true;
            }

            // Get current selectedCoins from store (may have been restored from localStorage)
            const currentState = store.getState().coinState;
            const coinsToUse = currentState.selectedCoins.length > 0 ? currentState.selectedCoins : selectedCoins;
            
            // Get coin symbols for CryptoCompare API
            const coinSymbols = coinsToUse
                .map(coin => coin.symbol)
                .filter((symbol): symbol is string => symbol !== undefined && symbol !== "");

            if (coinSymbols.length === 0) {
                // Only warn once, not on every fetch
                if (!hasWarnedNoCoinsRef.current) {
                    notify.warn("No coins selected", "Please select at least one coin to display chart data");
                    hasWarnedNoCoinsRef.current = true;
                }
                return;
            }
            
            // Reset warning flag when coins are selected
            hasWarnedNoCoinsRef.current = false;

            // Create mapping from coin ID to symbol for CoinGecko fallback
            const coinIdToSymbolMap = new Map<string, string>();
            coinsToUse.forEach(coin => {
                if (coin.id && coin.symbol) {
                    coinIdToSymbolMap.set(coin.id, coin.symbol);
                }
            });

            const raw: ChartValuesModel = await chartService.getChartDataFromCryptoCompare(coinSymbols, coinIdToSymbolMap);
            
            // Check if we got empty data (error occurred)
            if (!raw || Object.keys(raw).length === 0) {
                // Only show rate limit message if we actually have cached data to use
                if (cachedDataRef.current && dataHistoryRef.current.length > 0) {
                    if (!hasWarnedRateLimitRef.current) {
                        notify.warn("API Error", "Using cached data. Chart will continue showing last successful data.");
                        hasWarnedRateLimitRef.current = true;
                    }
                    // Keep showing the existing chart data
                    return;
                }
                // No cached data - error was already shown by validateAxios in ChartService
                return;
            }

            // Reset rate limit warning flag when we successfully get data
            hasWarnedRateLimitRef.current = false;

            // Cache the successful data
            cachedDataRef.current = raw;

            // Transform the data into Recharts format
            const chartValues = raw as ChartValuesModel;
            const now = new Date();
            const timeLabel = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
            
            const newDataPoint: ChartDataPoint = { time: timeLabel };
            
            // Add price for each coin
            Object.entries(chartValues).forEach(([coinSymbol, prices]) => {
                newDataPoint[coinSymbol.toUpperCase()] = prices.USD || 0;
            });

            // Add to history (keep last 20 data points to avoid clutter)
            dataHistoryRef.current = [...dataHistoryRef.current, newDataPoint].slice(-20);

            if (isMounted) {
                setData([...dataHistoryRef.current]);
            }
        }

        // Reset history when selected coins change
        dataHistoryRef.current = [];
        setData([]);
        cachedDataRef.current = null;
        hasWarnedNoCoinsRef.current = false;
        hasWarnedRateLimitRef.current = false;

        fetchAndSet();  // Initial fetch

        intervalRef.current = setInterval(fetchAndSet, 10000);

        return () => {
            isMounted = false;
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [selectedCoins, coins.length]);

    // Generate colors for each coin line
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];

    // Show empty state if no coins selected
    if (selectedCoins.length === 0) {
        return (
            <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center',
                minHeight: '400px',
                padding: '2rem'
            }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Coins Selected
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Please select at least one coin from the home page to view the chart.
                </Typography>
            </Box>
        );
    }

    // Show empty state if no data yet
    if (data.length === 0) {
        return (
            <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center',
                minHeight: '400px',
                padding: '2rem'
            }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                    Loading Chart Data...
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Fetching real-time price data for selected coins.
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
            width: '100%',
            padding: '2rem'
        }}>
            <LineChart
                style={{ width: '100%', maxWidth: '700px', height: '100%', maxHeight: '70vh', aspectRatio: 1.618 }}
                className="RealTimeChart"
                responsive
                data={data}
                margin={{
                    top: 5,
                    right: 30,
                    left: 0,
                    bottom: 5,
                }}
            >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis width="auto" />
                <Tooltip />
                <Legend />
                {selectedCoins.map((coin, index) => (
                    <Line
                        key={coin.id || coin.symbol || index}
                        type="monotone"
                        dataKey={coin.symbol?.toUpperCase()}
                        stroke={colors[index % colors.length]}
                        activeDot={{ r: 6 }}
                        name={coin.name || coin.symbol}
                    />
                ))}
                <RechartsDevtools />
            </LineChart>
        </Box>
    );
}