import { Box, Grid, Typography } from "@mui/material";
import { Header } from "../../LayoutArea/Header/Header";
import "./Home.css";
import AllCoinsGrid from "../../CoinCardArea/AllCoinsGrid/AllCoinsGrid";
import { CoinModel } from "../../../Models/CoinModel";
import { useSelector } from "react-redux";
import { AppState } from "../../../Redux/AppState";
import { TooManySelectedDialog } from "./TooManySelectedDialog";



// Helpful dummy data.
// After implementing Redux, this should be obsolete.
// @ts-ignore - Intentionally kept for reference
const demoCoins: CoinModel[] = [
    { symbol: "eth", name: "Ethereum", image: "https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628", },
    { symbol: "usdt", name: "Tether", image: "https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661", },
    { symbol: "bnb", name: "BNB", image: "https://coin-images.coingecko.com/coins/images/825/large/bnb-icon2_2x.png?1696501970", },
]



export function Home() {
    const filteredCoinsLength = useSelector(
        (state: AppState) => state.coinState.filteredCoins.length
    );
    const selectedCoinsLength = useSelector(
        (state: AppState) => state.coinState.selectedCoins.length
    );

    return (
        <div className="Home">

            {/* Appears ONLY in Home! */}
            <header>
                <Header />
            </header>

            <Grid container justifyContent="center" alignItems="center">
                <Grid container width="80%" gap="5vh"
                    justifyContent="center" flexDirection="column" alignItems="center">

                    <Typography width="80%" fontSize="2rem">
                        A website for all of your Cryptocurrency needs!
                    </Typography>

                    <Box sx={{ width: "100%", height: "1px", backgroundColor: "divider", margin: "2vh 0" }} />

                    <Typography width="100%" fontSize="3rem"><u>
                        Coins:
                    </u></Typography>
                    <Typography width="100%" fontSize="1rem" >
                        (Count: {filteredCoinsLength}) | (Selected: {selectedCoinsLength})</Typography>
                    <br />

                    <AllCoinsGrid />

                    <TooManySelectedDialog/>
                </Grid>
            </Grid>
        </div>
    );
}
