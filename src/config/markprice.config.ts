import { MarkPricesType } from "../types/markprice.types";

interface MarkPrice_Orderbooks_Reconnection {
  reconnectionAttempts: number;
  maxReconnectionAttempts: number;
  reconnectionWatitingTime: number;
  markpriceTimeOutSubscription?: NodeJS.Timeout;
}
export const MARKPICE_ORDERBOOKS_RECONNECTION: MarkPrice_Orderbooks_Reconnection =
  {
    reconnectionAttempts: 0,
    maxReconnectionAttempts: 3,
    reconnectionWatitingTime: 3,
  };

export const MAX_MARKPRICE_DIFFERENCE_MILISECONDS = 4000;

export const MarkPrice = new Map<string, MarkPricesType>();
