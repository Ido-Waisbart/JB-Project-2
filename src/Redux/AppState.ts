//  Models based on the APIs.
//  See AppConfig.ts for elaboration.

import { CoinSliceType } from "./CoinSlice";

export type AppState = {
    coinState: CoinSliceType;
};