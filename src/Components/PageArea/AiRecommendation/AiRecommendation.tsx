import { Box, Button, CircularProgress, FormControlLabel, Radio, RadioGroup, Typography } from "@mui/material";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { AppState } from "../../../Redux/AppState";
import { coinService } from "../../../Services/CoinService";
import { chatGptService } from "../../../Services/ChatGptService";
import { notify } from "../../../Utils/Notify";
import { coinSlice } from "../../../Redux/CoinSlice";
import { store } from "../../../Redux/Store";
import "./AiRecommendation.css";

type RecommendationResult = {
    recommendation: "BUY" | "DON'T BUY" | null;
    explanation: string;
};

export function AiRecommendation() {
    const selectedCoins = useSelector((state: AppState) => state.coinState.selectedCoins);
    const coins = useSelector((state: AppState) => state.coinState.coins);
    const [selectedCoinId, setSelectedCoinId] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);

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
        if (coins.length > 0) {
            const action = coinSlice.actions.restoreSelectedCoins();
            store.dispatch(action);
        }
    }, [coins.length]);

    const handleGetRecommendation = async () => {
        if (!selectedCoinId) {
            notify.warn("No coin selected", "Please select a coin to get a recommendation");
            return;
        }

        const selectedCoin = selectedCoins.find(coin => coin.id === selectedCoinId);
        if (!selectedCoin) {
            notify.error("Coin not found", "The selected coin could not be found");
            return;
        }

        setLoading(true);
        setRecommendation(null);

        try {
            // Fetch detailed coin information
            const coinInfo = await coinService.getCoinInfoForAI(selectedCoinId);
            
            if (!coinInfo || !coinInfo.market_data) {
                notify.error("Failed to fetch coin data", "Could not retrieve market data for this coin");
                setLoading(false);
                return;
            }

            const marketData = coinInfo.market_data;
            const coinName = coinInfo.name || selectedCoin.name || "Unknown";

            // Validate that we have essential data
            if (!marketData.current_price?.usd || marketData.current_price.usd === 0) {
                notify.error("Invalid coin data", "Current price data is missing or invalid for this coin");
                setLoading(false);
                return;
            }

            // Prepare data for ChatGPT
            const coinDataForAI = {
                name: coinName,
                current_price_usd: marketData.current_price.usd,
                market_cap_usd: marketData.market_cap?.usd || 0,
                volume_24h_usd: marketData.total_volume?.usd || 0,
                price_change_percentage_30d_in_currency: marketData.price_change_percentage_30d_in_currency?.usd || 0,
                price_change_percentage_60d_in_currency: marketData.price_change_percentage_60d_in_currency?.usd || 0,
                price_change_percentage_200d_in_currency: marketData.price_change_percentage_200d_in_currency?.usd || 0,
            };

            // Get recommendation from ChatGPT
            const response = await chatGptService.getCoinRecommendation(coinDataForAI);
            
            // Parse the response - more robust parsing
            const recommendationMatch = response.match(/RECOMMENDATION:\s*(BUY|DON'?T\s*BUY|NOT\s*BUY)/i);
            const explanationMatch = response.match(/EXPLANATION:\s*(.+?)(?:\n\n|\n[A-Z]+:|$)/is);
            
            // Fallback: try to find BUY/DON'T BUY anywhere in the response
            let recommendation: "BUY" | "DON'T BUY" | null = null;
            if (recommendationMatch) {
                const recText = recommendationMatch[1].toUpperCase();
                recommendation = (recText.includes("BUY") && !recText.includes("DON'T") && !recText.includes("DONT") && !recText.includes("NOT"))
                    ? "BUY" 
                    : "DON'T BUY";
            } else {
                // Fallback parsing
                const buyMatch = response.match(/\b(BUY|RECOMMEND\s+BUYING)\b/i);
                const dontBuyMatch = response.match(/\b(DON'?T\s*BUY|NOT\s*RECOMMEND|AVOID)\b/i);
                if (buyMatch && !dontBuyMatch) {
                    recommendation = "BUY";
                } else if (dontBuyMatch) {
                    recommendation = "DON'T BUY";
                }
            }

            const parsedRecommendation: RecommendationResult = {
                recommendation,
                explanation: explanationMatch 
                    ? explanationMatch[1].trim() 
                    : response.trim() // Fallback to full response if parsing fails
            };

            setRecommendation(parsedRecommendation);
        }
        catch (error: any) {
            notify.error("Failed to get recommendation", error.message || "An error occurred while fetching the recommendation");
        }
        finally {
            setLoading(false);
        }
    };

    if (selectedCoins.length === 0) {
        return (
            <Box className="AiRecommendation" sx={{ padding: "2rem", textAlign: "center" }}>
                <Typography variant="h4" gutterBottom>
                    AI Recommendations
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Please select at least one coin from the home page to get AI recommendations.
                </Typography>
            </Box>
        );
    }

    return (
        <Box className="AiRecommendation" sx={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
            <Typography variant="h4" gutterBottom>
                AI Recommendations
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ marginBottom: "2rem" }}>
                Select a coin to get an AI-powered investment recommendation based on current market data.
            </Typography>

            <Box sx={{ marginBottom: "2rem" }}>
                <Typography variant="h6" gutterBottom>
                    Selected Coins
                </Typography>
                <RadioGroup
                    value={selectedCoinId}
                    onChange={(e) => {
                        setSelectedCoinId(e.target.value);
                        setRecommendation(null); // Clear previous recommendation when selecting new coin
                    }}
                >
                    {selectedCoins.map((coin) => (
                        <FormControlLabel
                            key={coin.id}
                            value={coin.id || ""}
                            control={<Radio />}
                            label={
                                <Box sx={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                                    {coin.image && (
                                        <img 
                                            src={coin.image} 
                                            alt={coin.name} 
                                            style={{ width: "32px", height: "32px" }}
                                        />
                                    )}
                                    <Box>
                                        <Typography variant="body1" fontWeight="bold">
                                            {coin.name}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {coin.symbol?.toUpperCase()}
                                        </Typography>
                                    </Box>
                                </Box>
                            }
                        />
                    ))}
                </RadioGroup>
            </Box>

            <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={handleGetRecommendation}
                disabled={!selectedCoinId || loading}
                sx={{ marginBottom: "2rem", minWidth: "200px" }}
            >
                {loading ? (
                    <>
                        <CircularProgress size={20} sx={{ marginRight: "8px" }} />
                        Getting Recommendation...
                    </>
                ) : (
                    "Get AI Recommendation"
                )}
            </Button>

            {recommendation && (
                <Box
                    className="recommendation-box"
                    sx={{
                        marginTop: "2rem",
                        padding: "1.5rem",
                        borderRadius: "8px",
                        backgroundColor: recommendation.recommendation === "BUY" 
                            ? "rgba(76, 175, 80, 0.1)" 
                            : recommendation.recommendation === "DON'T BUY"
                            ? "rgba(244, 67, 54, 0.1)"
                            : "rgba(158, 158, 158, 0.1)",
                        border: `2px solid ${
                            recommendation.recommendation === "BUY" 
                                ? "#4CAF50" 
                                : recommendation.recommendation === "DON'T BUY"
                                ? "#F44336"
                                : "#9E9E9E"
                        }`,
                    }}
                >
                    <Typography 
                        variant="h5" 
                        gutterBottom
                        sx={{
                            color: recommendation.recommendation === "BUY" 
                                ? "#4CAF50" 
                                : recommendation.recommendation === "DON'T BUY"
                                ? "#F44336"
                                : "#9E9E9E",
                            fontWeight: "bold",
                        }}
                    >
                        {recommendation.recommendation 
                            ? `Recommendation: ${recommendation.recommendation}`
                            : "Recommendation"}
                    </Typography>
                    <Typography variant="body1" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
                        {recommendation.explanation}
                    </Typography>
                </Box>
            )}
        </Box>
    );
}
