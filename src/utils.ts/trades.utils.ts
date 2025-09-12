import { Trade } from "../types/trades.types";
import { indexerGrpcDerivativesApi } from "../config/indexerStream.config";
import { MAX_TRADES_LIMIT } from "../config/trades.config";

const fetchLatestTrades = async (marketId: string): Promise<Trade[]> => {
  const { trades } = await indexerGrpcDerivativesApi.fetchTrades({
    marketId,
    pagination: { limit: MAX_TRADES_LIMIT },
  });

  return trades.map((trade) => ({
    executedAt: trade.executedAt,
    tradeDirection: trade.tradeDirection,
    executionPrice: trade.executionPrice,
    executionQuantity: trade.executionQuantity,
  }));
};

export { fetchLatestTrades };
