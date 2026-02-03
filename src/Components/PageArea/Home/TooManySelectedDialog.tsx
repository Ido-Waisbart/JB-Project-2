import { Button, Dialog, DialogContent, DialogContentText, DialogTitle, List, ListItem, Typography } from "@mui/material";
import "./Home.css";
import React, { useEffect } from "react";
import { store } from "../../../Redux/Store";
import { coinSlice } from "../../../Redux/CoinSlice";
import { CoinModel } from "../../../Models/CoinModel";
import { useSelector } from "react-redux";
import { AppState } from "../../../Redux/AppState";

export function TooManySelectedDialog() {
    
    const [open, setOpen] = React.useState(false);
    const tooManySelected: boolean = useSelector(
        (state: AppState) => state.coinState.selectedCoins.length === 6
    );
    
    useEffect(() => {
      if(tooManySelected){
        setOpen(true);
      }
    }, [tooManySelected]);

    function handleUnselectCoin(coin: CoinModel): void {
        const action = coinSlice.actions.setCoinSelected({coin, shouldBeSelected: false});
        store.dispatch(action);
        setOpen(false);
    }

    return (
        <Dialog open={open} keepMounted
            disableEscapeKeyDown
            aria-describedby="alert-dialog-slide-description">
            <DialogTitle>Too many coins selected</DialogTitle>
            <DialogContent>
                <DialogContentText id="alert-dialog-slide-description">
                    The limit is 5.
                    Unselect one coin.
                </DialogContentText>
            </DialogContent>
            <List>
                {store.getState().coinState.selectedCoins.map(coin =>
                    <ListItem key={coin.id} style={{paddingTop: "4px", paddingBottom: "4px"}}>
                        <Button onClick={() => handleUnselectCoin(coin)} style={{gap: "8px",}}>
                            <img src={coin.image} style={{ height: "8vh", }} />
                            <Typography>Unselect: {coin.name}!</Typography>
                        </Button>
                    </ListItem>
                )}
            </List>
        </Dialog>
    );
}