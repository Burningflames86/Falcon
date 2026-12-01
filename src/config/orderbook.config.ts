import { OrderBook } from "../types/orderbook.types";

const MAX_ORDER_LIMIT: number = 20;

const topOrderBooks: OrderBook = {};
const remainingOrderBooks: OrderBook = {};

const initializedTopMarkets: Set<string> = new Set();

const orderBookInitialized = {
  isInitialized: false,
};

const COMPLETE_ORDERBOOKS_RECONNECTION = {
  reconnectionAttempts: 0,
  maxReconnectionAttempts: 3,
  reconnectionWatitingTime: 3,
};

const UPDATED_ORDERBOOKS_RECONNECTION = {
  ...COMPLETE_ORDERBOOKS_RECONNECTION,
};

export {
  MAX_ORDER_LIMIT,
  COMPLETE_ORDERBOOKS_RECONNECTION,
  UPDATED_ORDERBOOKS_RECONNECTION,
  orderBookInitialized,
  topOrderBooks,
  remainingOrderBooks,
  initializedTopMarkets,
};
