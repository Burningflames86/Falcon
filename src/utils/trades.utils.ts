import { LatestTrades, Trade } from "../types/trades.types";
import { indexerGrpcDerivativesApi } from "../config/indexerStream.config";
import { MAX_TRADES_LIMIT } from "../config/trades.config";
import { TradeExecutionSide } from "@injectivelabs/sdk-ts";

const fetchLatestTrades = async (marketId: string): Promise<LatestTrades> => {
  const { trades } = await indexerGrpcDerivativesApi.fetchTrades({
    marketId,
    executionSide: TradeExecutionSide.Taker,
    pagination: { limit: MAX_TRADES_LIMIT },
  });

  const recievedTrades: Trade[] = trades.map((trade) => ({
    executedAt: trade.executedAt,
    tradeDirection: trade.tradeDirection,
    executionPrice: trade.executionPrice,
    executionQuantity: trade.executionQuantity,
    tradeId: btoa(trade.tradeId),
  }));

  return { marketId, trades: recievedTrades };
};

export { fetchLatestTrades };
