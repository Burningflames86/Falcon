type MarketDataError = {
  error: boolean;
  code: "INVALID_MARKET_ID" | "ROOM_NOT_ASSIGNED" | "INVALID_STEP_NUMBER";
  msg:
    | "The marketId provided is invalid"
    | "Derivative Room is not assigned"
    | "The Step provided is invalid";
};

export { MarketDataError };
