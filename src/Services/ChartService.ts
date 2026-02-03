import axios from "axios";
import { appConfig } from "../Utils/AppConfig";
import { ChartValuesModel } from "../Models/RealTimeModel";
import { validateAxios } from "../Utils/ValidateAxios";
import { notify } from "../Utils/Notify";


class ChartService {
    // Fallback to CoinGecko when CryptoCompare is rate limited
    private async getChartDataFromCoinGecko(coinIdToSymbolMap: Map<string, string>): Promise<ChartValuesModel> {
        try {
            const ids = Array.from(coinIdToSymbolMap.keys()).join(",");
            const response = await axios.get<{ [coinId: string]: { usd: number } }>(
                `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
            );
            
            // Transform CoinGecko response to ChartValuesModel format
            const chartValues: ChartValuesModel = {};
            Object.entries(response.data).forEach(([coinId, priceData]) => {
                const symbol = coinIdToSymbolMap.get(coinId)?.toUpperCase() || coinId.toUpperCase();
                chartValues[symbol] = { USD: priceData.usd };
            });
            
            return chartValues;
        }
        catch (error: any) {
            // Error is handled by validateAxios if needed
            return {};
        }
    }

    public async getChartDataFromCryptoCompare(coinSymbols: string[], coinIdToSymbolMap?: Map<string, string>): Promise<ChartValuesModel> {
        try {
            if (coinSymbols.length === 0) {
                return {};
            }

            const symbols = coinSymbols.join(",").toUpperCase();
            const url = appConfig.currencyRateComparisonApiUrl.replace("<symbols>", symbols);
            const response = await axios.get<any>(url);
            
            // Check if CryptoCompare returned an error response
            if (response.data && typeof response.data === 'object' && 'Response' in response.data) {
                if (response.data.Response === "Error") {
                    const errorMessage = response.data.Message || "Unknown error from CryptoCompare API";
                    const isRateLimit = errorMessage.toLowerCase().includes("rate limit") || 
                                       errorMessage.toLowerCase().includes("over your rate limit");
                    
                    // If rate limited and we have CoinGecko fallback, try that
                    if (isRateLimit && coinIdToSymbolMap && coinIdToSymbolMap.size > 0) {
                        notify.warn("CryptoCompare Rate Limited", "Switching to CoinGecko API as fallback.");
                        const fallbackData = await this.getChartDataFromCoinGecko(coinIdToSymbolMap);
                        if (fallbackData && Object.keys(fallbackData).length > 0) {
                            return fallbackData;
                        }
                        // Fallback also failed, show error
                        notify.error("CryptoCompare API Error", errorMessage);
                        return {};
                    }
                    
                    // Show error as toast notification
                    notify.error("CryptoCompare API Error", errorMessage);
                    // Return empty object to indicate error
                    return {};
                }
            }
            
            // Validate that we have actual price data (not an error response)
            if (!response.data || typeof response.data !== 'object') {
                return {};
            }
            
            // Check if response has any coin data (keys should be coin symbols, not error fields)
            const dataKeys = Object.keys(response.data);
            if (dataKeys.length === 0 || dataKeys.includes('Response') || dataKeys.includes('Message')) {
                return {};
            }
            
            // Validate that at least one coin has valid price data
            let hasValidData = false;
            for (const key of dataKeys) {
                const coinData = response.data[key];
                if (coinData && typeof coinData === 'object' && 'USD' in coinData && typeof coinData.USD === 'number') {
                    hasValidData = true;
                    break;
                }
            }
            
            if (!hasValidData) {
                return {};
            }
            
            // Type assertion: if we got here, it should be valid ChartValuesModel
            return (response.data as ChartValuesModel) || {};
        }
        catch (error: any) {
            // If network error and we have CoinGecko fallback, try that
            if (coinIdToSymbolMap && coinIdToSymbolMap.size > 0) {
                notify.warn("CryptoCompare Error", "Trying CoinGecko API as fallback.");
                return await this.getChartDataFromCoinGecko(coinIdToSymbolMap);
            }
            
            // Show the actual error to help diagnose the issue
            validateAxios(error);
            // Return empty object to indicate error occurred
            return {};
        }
    }
}

export const chartService = new ChartService();
