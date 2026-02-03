import { Accordion, AccordionDetails, AccordionSummary, Box, CircularProgress, Grid, Switch, Typography } from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import "./CoinCard.css";
import { CoinExtraInfoModel, CoinModel } from "../../../Models/CoinModel";
import { ChangeEvent, SyntheticEvent, useEffect, useState } from "react";
import { coinSlice } from "../../../Redux/CoinSlice";
import { store } from "../../../Redux/Store";
import { useSelector } from "react-redux";
import { AppState } from "../../../Redux/AppState";
import { coinService } from "../../../Services/CoinService";
import { notify } from "../../../Utils/Notify";

type CoinCardProps = {
    coinData: CoinModel;
}

const CoinCard = (props: CoinCardProps) => {
    const [checked, setChecked] = useState(false);
    const [currentPrices, setCurrentPrices] = useState<{usd: number, eur: number, ils: number} | undefined>(undefined);
    const [loadingPrices, setLoadingPrices] = useState<boolean>(false);
    const isSelectedInState: boolean = useSelector(
        (state: AppState) => state.coinState.selectedCoins.find(coin => coin.id === props.coinData.id) !== undefined
    );

    useEffect(() => {
        setChecked(isSelectedInState);
    }, [isSelectedInState,]);

    function onSwitchCoin(_event: ChangeEvent<HTMLInputElement>, checked: boolean): void {
        const action = coinSlice.actions.setCoinSelected(
            { coin: props.coinData, shouldBeSelected: checked });
        store.dispatch(action);
    }

    async function handleChange(_event: SyntheticEvent<Element, Event>, _expanded: boolean): Promise<void> {
        if(currentPrices !== undefined || loadingPrices) return;
        
        setLoadingPrices(true);
        try {
            const moreInfo: CoinExtraInfoModel | undefined = await coinService.getMoreCoinInfo(props.coinData.id!);
            if (moreInfo) {
                setCurrentPrices({
                    usd: moreInfo.market_data?.current_price.usd!,
                    eur: moreInfo.market_data?.current_price.eur!,
                    ils: moreInfo.market_data?.current_price.ils!,
                });
            }
        } catch (error) {
            notify.error("Failed to load coin info", "Unable to fetch price information. Please try again later.");
        } finally {
            setLoadingPrices(false);
        }
    }

    return (<Box className="coin-card" style={{
        minHeight: "20vh",
        padding: "8px",
        flex: 1,
        backgroundColor: "rgba(181, 150, 102, 0.3)", // Semi-transparent brown/tan color
        borderRadius: "8px",
        display: "flex", gap: "4px", flexDirection: "column",
    }}>
        <Grid container style={{ flexDirection: "column", height: "100%", }}>
            <Grid container flex={1} style={{
                width: "100%",
                flexDirection: "row", justifyContent: "space-around",
            }}>
                <Grid container flex={1} style={{
                    flexDirection: "row", justifyContent: "start", gap: "16px",
                }}>
                    <img src={props.coinData.image} style={{ height: "10vh", }} />
                    <Grid flex={1} style={{ flexDirection: "column", gap: "2px", }}>
                        <span>{props.coinData.symbol}</span>
                        <span title={props.coinData.name}
                            style={{
                                textOverflow: "ellipsis", minWidth: 0,
                                overflow: "hidden",
                                whiteSpace: "nowrap", display: "block",
                                fontSize: "0.5rem",
                            }}>{props.coinData.name}</span>
                    </Grid>
                </Grid>
                <Box>
                    <Switch checked={checked} onChange={onSwitchCoin} />
                </Box>
            </Grid>
            <Accordion 
                style={{borderRadius: "8px", marginTop: "8px"}}
                sx={{ 
                    '&:before': { display: 'none' }, // Remove the default divider line
                    boxShadow: 'none' // Remove shadow if present
                }}
                onChange={handleChange}
            >
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                >
                    <Typography component="span">More Info</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    {loadingPrices ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60px' }}>
                            <CircularProgress size={24} />
                        </Box>
                    ) : currentPrices !== undefined ? (
                        <>
                            $ {currentPrices.usd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}<br/>
                            € {currentPrices.eur.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}<br/>
                            ₪ {currentPrices.ils.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}<br/>
                        </>
                    ) : null}
                </AccordionDetails>
            </Accordion>
        </Grid>
    </Box>);
}
export default CoinCard;