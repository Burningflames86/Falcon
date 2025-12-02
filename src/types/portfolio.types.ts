import { Subscription } from "rxjs";

export interface PortfolioStreamingReconnection {
  reconnectionAttempts: number;
  maxReconnectionAttempts: number;
  reconnectionWatitingTime: number;
  reconnectionTimeOutSubscription?: NodeJS.Timeout;
}

export interface SubscriptionMeta {
  subscription: Subscription;
  timeOutSubscription?: NodeJS.Timeout;
  reconnection: PortfolioStreamingReconnection;
}
