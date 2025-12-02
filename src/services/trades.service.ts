import { Subscription } from "rxjs";

import { sendNewTrade } from "../controllers/trades.controller";

import { TRADES_RECONNECTION } from "../config/trades.config";
import { indexergrpcDerivativesStream } from "../config/indexerStream.config";
import { TradeRecords } from "../types/trades.types";
import { TradeExecutionSide } from "@injectivelabs/sdk-ts";

const streamTradesFn = indexergrpcDerivativesStream.streamDerivativeTrades.bind(
  indexergrpcDerivativesStream,
);

let streamTrades: Subscription;
const restartTradesStreaming = (tradeRecords: TradeRecords) => {
  const activeTradeMarkets = Object.keys(tradeRecords);
  if (!activeTradeMarkets.length) return;
  if (streamTrades) streamTrades.unsubscribe();
  streamTrades = streamTradesFn({
    marketIds: activeTradeMarkets,
    executionSide: TradeExecutionSide.Taker,
    pagination: { startTime: Date.now(), limit: 1 },
    callback: (recievedTrade) => sendNewTrade(recievedTrade, tradeRecords),
    onStatusCallback: () => {
      reconnectTradesStreaming(tradeRecords);
    },
    onEndCallback: (status: any) =>
      console.log(`TRADE INDEXER STOPPED ${status}`),
  });
};

const reconnectTradesStreaming = (tradeRecords: TradeRecords) => {
  TRADES_RECONNECTION.reconnectionAttempts++;
  const {
    reconnectionAttempts,
    maxReconnectionAttempts,
    reconnectionWatitingTime,
  } = TRADES_RECONNECTION;
  if (reconnectionAttempts >= maxReconnectionAttempts) {
    console.log(`TRADE STREAMING MAX ATTEMPTS REACHED`);
    return;
  }

  setTimeout(
    () => {
      streamTrades.unsubscribe();
      restartTradesStreaming(tradeRecords);
    },
    reconnectionAttempts * reconnectionWatitingTime * 200,
  );
};

export { restartTradesStreaming };
