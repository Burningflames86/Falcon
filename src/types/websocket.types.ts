type MarketDataError = {
  error: boolean;
  code: "INVALID_MARKET_ID";
  msg: "The marketId provided is invalid";
};

export { MarketDataError };
