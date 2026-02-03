import { useEffect, useState } from "react";
import CoinCard from "../CoinCard/CoinCard";
import "./AllCoinsGrid.css";
import { coinService } from "../../../Services/CoinService";
import { CircularProgress, Grid, Typography } from "@mui/material";
import { useSelector } from "react-redux";
import { AppState } from "../../../Redux/AppState";

const AllCoinsGrid = () => {
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<boolean>(false);
    const filteredCoins = useSelector(
        (state: AppState) => state.coinState.filteredCoins
    );
    const allCoins = useSelector(
        (state: AppState) => state.coinState.coins
    );

    useEffect(() => {
        // Load coins if not already loaded
        if (allCoins.length === 0) {
            setLoading(true);
            setError(false);
            coinService.getAllCoins()
                .then(() => {
                    setLoading(false);
                })
                .catch(() => {
                    // Error is already handled by CoinService with notify
                    setError(true);
                    setLoading(false);
                });
        } else {
            setLoading(false);
        }
    }, [allCoins.length]);

    // Use filteredCoins directly from Redux - it's already reactive
    const coins = filteredCoins.length > 0 ? filteredCoins : allCoins;

    if (loading) {
        return (
            <Grid container style={{ width: "100%", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
                <Grid container direction="column" alignItems="center" gap={2}>
                    <CircularProgress />
                    <Typography variant="body1" color="text.secondary">Loading coins...</Typography>
                </Grid>
            </Grid>
        );
    }

    if (error) {
        return (
            <Grid container style={{ width: "100%", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
                <Typography variant="body1" color="error">Coins couldn't be loaded. Please try refreshing the page.</Typography>
            </Grid>
        );
    }

    return (
        <Grid container style={{ width: "100%", gap: "32px" }}>
            {coins.map(coin =>
                (<Grid key={coin.id} size={{ xs: 6, lg: 3, xl: 2 }}>
                    <CoinCard coinData={coin} />
                </Grid>)
            )}
        </Grid>
    );
}
export default AllCoinsGrid;