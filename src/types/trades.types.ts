import { TradeDirection } from "@injectivelabs/sdk-ts";

interface Trade {
  executedAt: number;
  tradeDirection: TradeDirection;
  executionPrice: string;
  executionQuantity: string;
  tradeId: string;
}

interface TradeRecords {
  [marketId: string]: Trade[];
}

interface LatestTrades {
  marketId: string;
  trades: Trade[];
}

export { Trade, TradeRecords, LatestTrades };
