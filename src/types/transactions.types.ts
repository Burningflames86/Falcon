const DENOMS: Record<string, string> = {
  inj: "inj",
  usdt: "peggy0xdAC17F958D2ee523a2206206994597C13D831ec7",
} as const;

const ORDERTYPES: Record<string, number> = {
  BUY: 1,
  SELL: 2,
} as const;

interface Oracles {
  oracles: {
    symbol: string;
    baseSymbol: string;
    quoteSymbol: string;
    oracleType: string;
    price: string;
  }[];
}

interface MarketInfo {
  oracleBase: string;
  oracleQuote: string;
  oracleType: string;
  oracleScaleFactor: number;
  reduceMarginRatio: string;
  initialMarginRatio: string;
  maintenanceMarginRatio: string;
  isPerpetual: boolean;
  marketId: string;
  marketStatus: string;
  ticker: string;
  quoteDenom: string;
  quoteToken: {
    name: string;
    address: string;
    symbol: string;
    logo: string;
    decimals: number;
    coinGeckoId: string;
    tokenType: string;
  };
  makerFeeRate: string;
  takerFeeRate: string;
  serviceProviderFee: string;
  minPriceTickSize: number;
  minQuantityTickSize: number;
  minNotional: number;
}

export { DENOMS, ORDERTYPES, Oracles, MarketInfo };
