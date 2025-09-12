import { Subscription } from "rxjs";

import { sendNewTrade } from "../controllers/trades.controller";

import { TRADES_RECONNECTION } from "../config/trades.config";
import { indexergrpcDerivativesStream } from "../config/indexerStream.config";
import { trades } from "../config/trades.config";

const streamTradesFn = indexergrpcDerivativesStream.streamDerivativeTrades.bind(
  indexergrpcDerivativesStream
);

let streamTrades: Subscription;
const startTradesStreaming = (marketId: string) => {
  if (streamTrades) streamTrades.unsubscribe();
  streamTrades = streamTradesFn({
    marketId,
    pagination: { startTime: Date.now(), limit: 1 },
    callback: (recievedTrade) => sendNewTrade(recievedTrade, trades),
    onStatusCallback: () => {
      reconnectTradesStreaming(marketId);
    },
    onEndCallback: (status: any) => console.log(`CURRENT STATUS ${status}`),
  });
};

const reconnectTradesStreaming = (marketId: string) => {
  TRADES_RECONNECTION.reconnectionAttempts++;
  const {
    reconnectionAttempts,
    maxReconnectionAttempts,
    reconnectionWatitingTime,
  } = TRADES_RECONNECTION;
  if (reconnectionAttempts > maxReconnectionAttempts) return;

  setTimeout(() => {
    streamTrades.unsubscribe();
    startTradesStreaming(marketId);
  }, reconnectionAttempts * reconnectionWatitingTime);
};

export { startTradesStreaming };
