import { IndexerDerivativeStreamTransformer } from "@injectivelabs/sdk-ts";

import { Trade, TradeRecords } from "../types/trades.types";
import { fetchLatestTrades } from "../utils.ts/trades.utils";

import { TRADES_RECONNECTION } from "../config/trades.config";
import io from "../index";

const sendLatestTrades = async (
  marketId: string,
  trades: TradeRecords
): Promise<Trade[]> => {
  if (!(marketId in trades))
    trades[marketId] = await fetchLatestTrades(marketId);
  return trades[marketId];
};

const sendNewTrade = (
  recievedTrade: ReturnType<
    typeof IndexerDerivativeStreamTransformer.tradesStreamCallback
  >,
  trades: TradeRecords
) => {
  TRADES_RECONNECTION.reconnectionAttempts = 0;
  if (!recievedTrade.trade) return;
  const {
    marketId,
    executedAt,
    tradeDirection,
    executionPrice,
    executionQuantity,
  } = recievedTrade.trade;

  trades[marketId].unshift({
    executedAt,
    tradeDirection,
    executionPrice,
    executionQuantity,
  });
  trades[marketId].pop();
  io.to(marketId).emit("single_trade", trades[marketId][0]);
};

export { sendLatestTrades, sendNewTrade };
