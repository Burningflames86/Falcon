import { Subscription } from "rxjs";

import { OrderBook } from "../types/orderbook.types";
import { indexergrpcDerivativesStream } from "../config/indexerStream.config";
import { topMarketIds } from "../config/markets.config";
import {
  topOrderBooks,
  COMPLETE_ORDERBOOKS_RECONNECTION,
  UPDATED_ORDERBOOKS_RECONNECTION,
  orderBookInitialized,
  initializedTopMarkets,
} from "../config/orderbook.config";
import {
  getCompleteOrderBook,
  getUpdatedOrderBook,
} from "../controllers/orderbook.controllers";

const streamCompleteOrderBookFn =
  indexergrpcDerivativesStream.streamDerivativeOrderbookV2.bind(
    indexergrpcDerivativesStream,
  );
const streamOrderBookUpdatesFn =
  indexergrpcDerivativesStream.streamDerivativeOrderbookUpdate.bind(
    indexergrpcDerivativesStream,
  );

let streamCompletedTopOrderBook: Subscription;
let streamUpdatedTopOrderBook: Subscription;

const initializeOrderBooks = () => {
  console.log("RUNNING TOP ORDER BOOKS INDEXER");

  if (streamCompletedTopOrderBook) streamCompletedTopOrderBook.unsubscribe();
  if (streamUpdatedTopOrderBook) streamUpdatedTopOrderBook.unsubscribe();

  initializedTopMarkets.clear();

  streamCompletedTopOrderBook = streamCompleteOrderBookFn({
    marketIds: topMarketIds,
    callback: (receivedOrderBook) =>
      getCompleteOrderBook(receivedOrderBook, topOrderBooks),
    onStatusCallback: (err) =>
      console.log(
        `SOMETHING WENT WRONG WITH CompletedTopOrderBook: ${err.details}`,
      ),
    onEndCallback: (err) =>
      console.log(`CompletedTopOrderBook stopped: ${err?.details}`),
  });
  streamUpdatedTopOrderBook = streamOrderBookUpdatesFn({
    marketIds: topMarketIds,
    callback: (receivedOrderBook) =>
      getUpdatedOrderBook(receivedOrderBook, topOrderBooks),
    onStatusCallback: (err) =>
      console.log(
        `SOMETHING WENT WRONG WITH UpdatedTopOrderBook: ${err.details}`,
      ),
    onEndCallback: (err) =>
      console.log(`UpdatedTopOrderBook stopped: ${err?.details}`),
  });
};

let streamCompleteRemainingOrderBook: Subscription;
let streamUpdatedRemainingOrderBook: Subscription;

const restartRemainingOrderBooksStream = (remainingOrderBooks: OrderBook) => {
  if (streamCompleteRemainingOrderBook)
    streamCompleteRemainingOrderBook.unsubscribe();
  if (streamUpdatedRemainingOrderBook)
    streamUpdatedRemainingOrderBook.unsubscribe();

  const remainingOrderBookIds = Object.keys(remainingOrderBooks);
  if (!remainingOrderBookIds.length) return;

  restartCompleteOrderBooksStream(remainingOrderBooks, remainingOrderBookIds);
  restartUpdatedOrderBooksStream(remainingOrderBooks, remainingOrderBookIds);
};

const restartCompleteOrderBooksStream = (
  remainingOrderBooks: OrderBook,
  marketIds: string[],
) => {
  streamCompleteRemainingOrderBook = streamCompleteOrderBookFn({
    marketIds: marketIds,
    callback: (recievedOrderBook) => {
      COMPLETE_ORDERBOOKS_RECONNECTION.reconnectionAttempts = 0;
      getCompleteOrderBook(recievedOrderBook, remainingOrderBooks);
    },
    onStatusCallback: () =>
      reconnectCompleteOrderBooksStream(remainingOrderBooks, marketIds),
    onEndCallback: (status: any) => {
      console.log(`COMPLETE ORDERBOOK INDEXER ENDED ${status}`);
    },
  });
};

const restartUpdatedOrderBooksStream = (
  remainingOrderBooks: OrderBook,
  marketIds: string[],
) => {
  streamUpdatedRemainingOrderBook = streamOrderBookUpdatesFn({
    marketIds: marketIds,
    callback: (recievedOrderBook) => {
      UPDATED_ORDERBOOKS_RECONNECTION.reconnectionAttempts = 0;
      getUpdatedOrderBook(recievedOrderBook, remainingOrderBooks);
    },
    onStatusCallback: () =>
      reconnectUpdateOrderBooksStream(remainingOrderBooks, marketIds),
    onEndCallback: (status: any) => {
      console.log(`UPDATE ORDERBOOK INDEXER ENDED ${status}`);
    },
  });
};

const reconnectCompleteOrderBooksStream = (
  remainingOrderBooks: OrderBook,
  marketIds: string[],
) => {
  COMPLETE_ORDERBOOKS_RECONNECTION.reconnectionAttempts++;
  const {
    reconnectionAttempts,
    maxReconnectionAttempts,
    reconnectionWatitingTime,
  } = COMPLETE_ORDERBOOKS_RECONNECTION;
  if (reconnectionAttempts >= maxReconnectionAttempts) {
    console.log(
      "RECONNECTION ATTEMPTS REACHED COMPLETE_ORDERBOOKS_RECONNECTION",
    );
    return;
  }

  setTimeout(
    () => {
      streamCompleteRemainingOrderBook.unsubscribe();
      restartCompleteOrderBooksStream(remainingOrderBooks, marketIds);
    },
    reconnectionAttempts * reconnectionWatitingTime * 150,
  );
};

const reconnectUpdateOrderBooksStream = (
  remainingOrderBooks: OrderBook,
  marketIds: string[],
) => {
  UPDATED_ORDERBOOKS_RECONNECTION.reconnectionAttempts++;
  const {
    reconnectionAttempts,
    maxReconnectionAttempts,
    reconnectionWatitingTime,
  } = UPDATED_ORDERBOOKS_RECONNECTION;
  if (reconnectionAttempts >= maxReconnectionAttempts) {
    console.log(
      "RECONNECTION ATTEMPTS REACHED UPDATED_ORDERBOOKS_RECONNECTION",
    );
    return;
  }

  setTimeout(
    () => {
      streamUpdatedRemainingOrderBook.unsubscribe();
      restartUpdatedOrderBooksStream(remainingOrderBooks, marketIds);
    },
    reconnectionAttempts * reconnectionWatitingTime * 500,
  );
};

export { initializeOrderBooks, restartRemainingOrderBooksStream };
