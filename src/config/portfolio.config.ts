import { BigNumber } from "@injectivelabs/utils";
import {
  PortfolioStreamingReconnection,
  SubscriptionMeta,
} from "../types/portfolio.types";

type tokenBalanceMap = Map<string, BigNumber>;

export const defaulPortfolioStreamingReconnection: PortfolioStreamingReconnection =
  {
    maxReconnectionAttempts: 3,
    reconnectionAttempts: 0,
    reconnectionWatitingTime: 3,
  };

export const portfolioStreamingSubscriptions = new Map<
  string,
  SubscriptionMeta
>();
export const walletsPortfolio = new Map<string, tokenBalanceMap>();
