import axios from "axios";
import { appConfig, } from "../Utils/AppConfig";
import { CoinExtraInfoModel, CoinModel, } from "../Models/CoinModel";
import { coinSlice } from "../Redux/CoinSlice";
import { store } from "../Redux/Store";
import { validateAxios } from "../Utils/ValidateAxios";


class CoinService {
    private loadingCoinsPromise: Promise<CoinModel[]> | null = null;

    public async getAllCoins(): Promise<CoinModel[]> {
        // Check if coins are already loaded in Redux
        const currentState = store.getState();
        if (currentState.coinState.coins.length > 0) {
            return currentState.coinState.coins;
        }

        // If already loading, return the existing promise to prevent duplicate calls
        if (this.loadingCoinsPromise) {
            return this.loadingCoinsPromise;
        }

        // Create a new loading promise
        this.loadingCoinsPromise = (async () => {
            try {
                const response = await axios.get<CoinModel[]>(appConfig.allCoinsApiUrl);
                const coins = response.data;

                const action = coinSlice.actions.initCoins(coins);
                store.dispatch(action);

                this.loadingCoinsPromise = null; // Clear the promise after success
                return coins;
            }
            catch (error: any) {
                this.loadingCoinsPromise = null; // Clear the promise after error
                validateAxios(error);
                return [];
            }
        })();

        return this.loadingCoinsPromise;
    }

    public async getMoreCoinInfo(id: string): Promise<CoinExtraInfoModel | undefined> {
        try {
            const response = await axios.get<CoinExtraInfoModel>(appConfig.moreCoinInfoApiUrl + id);
            const dbCoin = response.data;
            return dbCoin;
        }
        catch (error: any) {
            validateAxios(error);
            return undefined;
        }
    }

    public async getCoinInfoForAI(id: string): Promise<CoinExtraInfoModel | undefined> {
        try {
            // Fetch with market_data=true to get all required fields for AI recommendation
            const response = await axios.get<CoinExtraInfoModel>(appConfig.moreCoinInfoApiUrl + id + "?market_data=true");
            const dbCoin = response.data;
            return dbCoin;
        }
        catch (error: any) {
            validateAxios(error);
            return undefined;
        }
    }
}

export const coinService = new CoinService();
