import { configureStore } from "@reduxjs/toolkit";
import { AppState } from "./AppState";
import { coinSlice } from "./CoinSlice";

export const store = configureStore<AppState>({
    reducer: {
        coinState: coinSlice.reducer,  // Connect AppState coins and filter to our slice.
    }
});