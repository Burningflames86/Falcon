import { indexerGrpcOracleStream } from "../config/indexerStream.config";
import { getMarkPriceOfMarkets } from "../controllers/markprice.controllers";
import { topMarketIds, remainingMarketIds } from "../config/markets.config";
import { MARKPICE_ORDERBOOKS_RECONNECTION } from "../config/markprice.config";

const getMarkPriceStreamFn = () => {
  console.log("\nSTARTING MARKPRICE STREAM\n");
  return indexerGrpcOracleStream.streamOraclePricesByMarkets.call(
    indexerGrpcOracleStream,
    {
      marketIds: [...topMarketIds, ...remainingMarketIds],
      callback: getMarkPriceOfMarkets,
      onStatusCallback: reconnectPriceStreaming,
      onEndCallback: (status: any) =>
        console.log(`MARK PRICE STREAMING STOPPED ${status}`),
    },
  );
};

let markPriceStreamFn: ReturnType<typeof getMarkPriceStreamFn>;

const reconnectPriceStreaming = () => {
  MARKPICE_ORDERBOOKS_RECONNECTION.reconnectionAttempts++;
  const {
    reconnectionAttempts,
    maxReconnectionAttempts,
    reconnectionWatitingTime,
  } = MARKPICE_ORDERBOOKS_RECONNECTION;

  if (reconnectionAttempts >= maxReconnectionAttempts) {
    console.log(
      "Makrprice Streaming Reconnection Max Reconnection Attempts Reached",
    );
    return;
  }

  shutDownMarkPriceStreaming();
  MARKPICE_ORDERBOOKS_RECONNECTION.markpriceTimeOutSubscription = setTimeout(
    startMarkPriceStreaming,
    reconnectionWatitingTime * reconnectionAttempts * 200,
  );
};

export const startMarkPriceStreaming = () =>
  !markPriceStreamFn || markPriceStreamFn.closed
    ? (markPriceStreamFn = getMarkPriceStreamFn())
    : null;

export const shutDownMarkPriceStreaming = () => {
  console.log("\nSHUTTING DOWN MARK PRICE STREAM\n");
  if (!markPriceStreamFn || markPriceStreamFn.closed) return;
  if (MARKPICE_ORDERBOOKS_RECONNECTION.markpriceTimeOutSubscription) {
    MARKPICE_ORDERBOOKS_RECONNECTION.markpriceTimeOutSubscription.close();
    MARKPICE_ORDERBOOKS_RECONNECTION.markpriceTimeOutSubscription = undefined;
  }
  markPriceStreamFn.unsubscribe();
};
