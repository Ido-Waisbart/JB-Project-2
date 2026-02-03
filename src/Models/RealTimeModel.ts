export class ChartValuesModel {
    [coinSymbol: string]: {
        [currency: string]: number;
    };
};

export type ChartRow = {
    coin: string;
    price: number;
};

// Normalization into a more regular model.
export function toRechartsData(
    data: ChartValuesModel,
    currency: string
): ChartRow[] {
    return Object.entries(data).map(([coin, prices]) => ({
        coin,
        price: prices[currency],
    }));
}