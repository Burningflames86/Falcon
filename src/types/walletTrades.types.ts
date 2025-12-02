import { Subscription } from "rxjs";
import { PortfolioStreamingReconnection } from "./portfolio.types";

export interface WalletPositions {
  direction: string;
  quantity: string;
  entryPrice: string;
  margin: string;
  liquidationPrice: string;
  marketId: string;
}

export interface WalletOrders {
  orderHash: string;
  orderSide: string;
  marketId: string;
  margin: string;
  price: string;
  quantity: string;
  triggerPrice: string;
  unfilledQuantity: string;
  state: string;
}

type WalletPositionsMap = Map<string, WalletPositions>;
type WalletOrdersMap = Map<string, WalletOrders>;

export type WalletTrades = Map<
  string,
  {
    positions: {
      activePositions?: WalletPositionsMap;
      subscriptions: {
        stream: Subscription;
        reconnection: PortfolioStreamingReconnection;
      };
    };
    orders: {
      activeOrders?: WalletOrdersMap;
      subscriptions: {
        stream: Subscription;
        reconnection: PortfolioStreamingReconnection;
      };
    };
    subscriptionClosingTimeOut?: NodeJS.Timeout;
  }
>;
