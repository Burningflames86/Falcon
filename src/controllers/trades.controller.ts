import { IndexerDerivativeStreamTransformer } from "@injectivelabs/sdk-ts";

import { Trade, TradeRecords } from "../types/trades.types";
import { fetchLatestTrades } from "../utils.ts/trades.utils";

import { MAX_TRADES_LIMIT, TRADES_RECONNECTION } from "../config/trades.config";
import io from "../index";

const sendLatestTrades = async (
  marketId: string,
  trades: TradeRecords
): Promise<{
  latestTrades: { marketId: string; trades: Trade[] };
  newTradeMarketAdded: boolean;
}> => {
  let newTradeMarketAdded = false;
  if (!(marketId in trades)) {
    const { trades: recievedTrades } = await fetchLatestTrades(marketId);
    trades[marketId] = recievedTrades;
    newTradeMarketAdded = true;
  }
  return {
    latestTrades: { marketId, trades: trades[marketId] },
    newTradeMarketAdded,
  };
};

const sendNewTrade = (
  recievedTrade: ReturnType<
    typeof IndexerDerivativeStreamTransformer.tradesStreamCallback
  >,
  existing_trades: TradeRecords
) => {
  TRADES_RECONNECTION.reconnectionAttempts = 0;
  if (!recievedTrade.trade) return;
  const {
    marketId,
    executedAt,
    tradeDirection,
    executionPrice,
    executionQuantity,
    tradeId,
  } = recievedTrade.trade;

  const parsedTrade: Trade = {
    executedAt,
    tradeDirection,
    executionPrice,
    executionQuantity,
    tradeId: btoa(tradeId),
  };

  if (existing_trades[marketId]) {
    existing_trades[marketId].unshift(parsedTrade);
    if (existing_trades[marketId].length > MAX_TRADES_LIMIT)
      existing_trades[marketId].pop();
  } else existing_trades[marketId] = [parsedTrade];

  io.to(marketId).emit("trade", { marketId, ...existing_trades[marketId][0] });
};

export { sendLatestTrades, sendNewTrade };
