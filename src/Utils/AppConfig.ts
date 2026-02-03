//  Based on APIs in page 11 of https://drive.google.com/file/d/1QpZr0BU7VFjELPnx23m1yxj3kPVEV6nD/view

//  In these examples:  <coin-id> = bitcoin
//                      <symbols> = btc,eth,doge
//  
//  All coins - https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd
//  More Coin Info data - https://api.coingecko.com/api/v3/coins/<coin-id>
//  Currency/Exchange Rates/Movement Comparison - https://min-api.cryptocompare.com/data/pricemulti?tsyms=usd&fsyms=<symbols>
//  Data about a coin for AI recommendation (Same as More Coin Info) - https://api.coingecko.com/api/v3/coins/<coin-id>?market_data=true
//  ChatGPT Completions (See folder 22 and 23 I think) - https://api.openai.com/v1/chat/completions

class AppConfig {
    public readonly allCoinsApiUrl = "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd";
    public readonly moreCoinInfoApiUrl = "https://api.coingecko.com/api/v3/coins/";
    public readonly currencyRateComparisonApiUrl = "https://min-api.cryptocompare.com/data/pricemulti?tsyms=usd&fsyms=<symbols>";
    public readonly chatGptCompletionApiUrl = "https://api.openai.com/v1/chat/completions";
}

export const appConfig = new AppConfig();
