import { TradeDirection } from "@injectivelabs/sdk-ts";

interface Trade {
  executedAt: number;
  tradeDirection: TradeDirection;
  executionPrice: string;
  executionQuantity: string;
}

interface TradeRecords {
  [marketId: string]: Trade[];
}

export { Trade, TradeRecords };
