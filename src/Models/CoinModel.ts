export class CoinModel {
	public id?: string;
	public symbol?: string;
	public name?: string;
    public image?: string;
}

export class CoinExtraInfoModel {
    public name?: string;
    public market_data?: {
        current_price: {usd: number, eur: number, ils: number};
        market_cap?: {usd: number};
        total_volume?: {usd: number};
        price_change_percentage_30d_in_currency?: {usd: number};
        price_change_percentage_60d_in_currency?: {usd: number};
        price_change_percentage_200d_in_currency?: {usd: number};
    };
}
