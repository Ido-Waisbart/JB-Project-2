import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CoinModel } from "../Models/CoinModel";
import { saveSelectedCoinsToLocalStorage, loadSelectedCoinsFromLocalStorage } from "../Utils/LocalStorage";

// Init coins reducer: (Takes an entire coin array, and sets it to the Redux state.)
function initCoins(currentState: CoinSliceType, action: PayloadAction<CoinModel[]>): CoinSliceType {
    const newCoins = action.payload;  // Get the new coins.
    let newState = {...currentState, coins: [...newCoins]};
    
    // Initialize filteredCoins to match coins if no filter has been applied yet
    // (filteredCoins.length === 0 means no filter has been set)
    if (newState.filteredCoins.length === 0) {
        newState.filteredCoins = [...newCoins];
    }
    
    // Restore selected coins from localStorage if they exist and match current coins
    if (newState.selectedCoins.length === 0) {
        const storedSelectedCoins = loadSelectedCoinsFromLocalStorage();
        if (storedSelectedCoins.length > 0) {
            // Match stored coin IDs with the actual coins
            const matchedCoins = storedSelectedCoins
                .map(storedCoin => newCoins.find(coin => coin.id === storedCoin.id))
                .filter((coin): coin is CoinModel => coin !== undefined);
            
            // Only restore if we found matches (max 6 coins)
            if (matchedCoins.length > 0 && matchedCoins.length <= 6) {
                newState.selectedCoins = matchedCoins;
                // Save the matched coins back to localStorage to ensure data consistency
                saveSelectedCoinsToLocalStorage(matchedCoins);
            }
        }
    }
    
    return newState;  // Return the new state.
}

function setCoinSelected(currentState: CoinSliceType,
                         action: PayloadAction<{coin: CoinModel, shouldBeSelected: boolean}>): CoinSliceType {
    const targetCoin: CoinModel = action.payload.coin;
    const shouldBeSelected: boolean = action.payload.shouldBeSelected;
    let newState = {...currentState, selectedCoins: [...currentState.selectedCoins]};  // Deep-copy selected coins.
    
    // Validate.
    
    // If the user wants to select the unselected 'btc':
    // isSelected = false
    // shouldBeSelected = true
    const isSelected = (newState.selectedCoins.find(coin => coin.id === targetCoin.id) !== undefined);
    if(isSelected === shouldBeSelected)
    {
        // Illogical - There must have been an error in the code.
        throw new Error(`setCoinSelected() implemented incorrectly. Tried to apply incorrect shouldBeSelected value: ${shouldBeSelected}, ${JSON.stringify(targetCoin)}, ${JSON.stringify(newState.selectedCoins)}`);
    }

    if(!shouldBeSelected && newState.selectedCoins.length === 0){
        // Illogical - There must have been an error in the code.
        throw new Error("setCoinSelected() implemented incorrectly. Too many unselected coins.");
    }

    if(shouldBeSelected && newState.selectedCoins.length >= 6){
        // Illogical - There must have been an error in the code.
        throw new Error("setCoinSelected() implemented incorrectly. Too many selected coins.");
    }



    // Execute.

    if (shouldBeSelected) {
        newState.selectedCoins.push(targetCoin);
    }
    else {
       newState.selectedCoins = newState.selectedCoins.filter(coin => coin.id !== targetCoin.id);
    }

    // Save to localStorage whenever selectedCoins changes
    saveSelectedCoinsToLocalStorage(newState.selectedCoins);

    return newState;  // Return the new state.
}

// Restore selected coins from localStorage (can be called from any page)
function restoreSelectedCoins(currentState: CoinSliceType, _action: PayloadAction<void>): CoinSliceType {
    let newState = {...currentState};
    
    // Only restore if coins are loaded
    if (newState.coins.length > 0) {
        const storedSelectedCoins = loadSelectedCoinsFromLocalStorage();
        if (storedSelectedCoins.length > 0) {
            // Match stored coin IDs with the actual coins
            const matchedCoins = storedSelectedCoins
                .map(storedCoin => newState.coins.find(coin => coin.id === storedCoin.id))
                .filter((coin): coin is CoinModel => coin !== undefined);
            
            // Check if current selectedCoins matches stored coins (by IDs)
            const currentIds = newState.selectedCoins.map(c => c.id).sort();
            const storedIds = matchedCoins.map(c => c.id).sort();
            const idsMatch = currentIds.length === storedIds.length && 
                           currentIds.every((id, index) => id === storedIds[index]);
            
            // Restore if we found matches and they don't match current state
            // Also restore if current state is empty but we have stored coins
            if (matchedCoins.length > 0 && matchedCoins.length <= 6 && (!idsMatch || newState.selectedCoins.length === 0)) {
                newState.selectedCoins = matchedCoins;
                // Save the matched coins back to localStorage to ensure data consistency
                saveSelectedCoinsToLocalStorage(matchedCoins);
            }
        }
    }
    
    return newState;
}

// Filter coins reducer: Filters coins based on search string
// This belongs in Redux as it manages state that multiple components need to access
function filterCoins(currentState: CoinSliceType, action: PayloadAction<string>): CoinSliceType {
    const filter = action.payload;
    let newState = {...currentState};
    newState.filteredCoins = newState.coins.filter(coin => {
        return coin.name?.toLowerCase().includes(filter) || coin.symbol?.toLowerCase().includes(filter);
    });  //  Filter the coins.
    return newState;  // Return the new state.
}

export type CoinSliceType = {
    coins: CoinModel[];
    selectedCoins: CoinModel[];
    filteredCoins: CoinModel[];
};

export const coinSlice = createSlice({
    name: "coin-slice",
    initialState: {
        coins: [] as CoinModel[],
        selectedCoins: [] as CoinModel[],
        filteredCoins: [] as CoinModel[],
    } as CoinSliceType,
    reducers: {initCoins, filterCoins, setCoinSelected, restoreSelectedCoins},
});