import { CoinModel } from "../Models/CoinModel";
import { notify } from "./Notify";

const SELECTED_COINS_STORAGE_KEY = "selectedCoins";

export function saveSelectedCoinsToLocalStorage(coins: CoinModel[]): void {
    try {
        // Only save essential data (id, symbol, name) to minimize storage
        const coinsToSave = coins.map(coin => ({
            id: coin.id,
            symbol: coin.symbol,
            name: coin.name,
            image: coin.image
        }));
        localStorage.setItem(SELECTED_COINS_STORAGE_KEY, JSON.stringify(coinsToSave));
    }
    catch (error) {
        notify.error("Storage Error", "Failed to save selected coins. Your selections may not persist after refresh.");
    }
}

export function loadSelectedCoinsFromLocalStorage(): CoinModel[] {
    try {
        const stored = localStorage.getItem(SELECTED_COINS_STORAGE_KEY);
        if (!stored) {
            return [];
        }
        const parsed = JSON.parse(stored) as CoinModel[];
        return Array.isArray(parsed) ? parsed : [];
    }
    catch (error) {
        notify.error("Storage Error", "Failed to load saved coin selections.");
        return [];
    }
}
