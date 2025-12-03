import { TradeRecords } from "../types/trades.types";

const MAX_TRADES_LIMIT = 20;

const trades: TradeRecords = {};

const TRADES_RECONNECTION = {
  reconnectionAttempts: 0,
  maxReconnectionAttempts: 3,
  reconnectionWatitingTime: 3,
};

export { MAX_TRADES_LIMIT, TRADES_RECONNECTION, trades };
