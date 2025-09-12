import { IndexerDerivativeStreamTransformer } from "@injectivelabs/sdk-ts";
import { OrderBook } from "../types/orderbook.types";
import { sentOrderBook } from "../types/orderbook.types";

import io from "../index";

import {
  modifyBestOrders,
  getBestUpdatedOrders,
} from "../utils.ts/orderbook.utils";

const getCompleteOrderBook = (
  receivedOrderBook: ReturnType<
    typeof IndexerDerivativeStreamTransformer.orderbookV2StreamCallback
  >,
  orderBooks: OrderBook
) => {
  const recievedOrders = receivedOrderBook.orderbook;
  if (!recievedOrders) return;
  const marketId = receivedOrderBook.marketId;
  if (!orderBooks[marketId])
    orderBooks[marketId] = { buys: [], sells: [], sequence: 0 };
  const prevOrders = orderBooks[marketId];
  const prevBuyOrders = prevOrders.buys;
  const newBuysOrders = recievedOrders.buys;
  const prevSellOrders = prevOrders.sells;
  const newSellOrders = recievedOrders.sells;

  modifyBestOrders(prevBuyOrders, newBuysOrders, true);
  modifyBestOrders(prevSellOrders, newSellOrders, false);

  prevOrders.sequence = recievedOrders.sequence;
};

const getUpdatedOrderBook = (
  receivedOrderBook: ReturnType<
    typeof IndexerDerivativeStreamTransformer.orderbookV2StreamCallback
  >,
  orderBooks: OrderBook
) => {
  const marketId = receivedOrderBook.marketId;
  const recievedOrders = receivedOrderBook.orderbook;
  const prevOrders = orderBooks[marketId];
  if (
    !recievedOrders ||
    !prevOrders ||
    recievedOrders.sequence != prevOrders.sequence + 1
  )
    return;
  const prevBuyOrders = prevOrders.buys;
  const newBuysOrders = recievedOrders.buys;
  const prevSellOrders = prevOrders.sells;
  const newSellOrders = recievedOrders.sells;

  let orderChanged = false;
  if (newBuysOrders.length) {
    const {
      changeInOrders: changeInBuyOrders,
      newBestUpdatedOrders: newBestBuyUpdateOrders,
    } = getBestUpdatedOrders(prevBuyOrders, newBuysOrders, true);

    orderChanged = changeInBuyOrders;
    modifyBestOrders(prevBuyOrders, newBestBuyUpdateOrders, true);
  }

  if (newSellOrders.length) {
    const {
      changeInOrders: changeInSellOrders,
      newBestUpdatedOrders: newBestSellUpdateOrders,
    } = getBestUpdatedOrders(prevSellOrders, newSellOrders, false);

    orderChanged = orderChanged == false ? changeInSellOrders : orderChanged;
    modifyBestOrders(prevSellOrders, newBestSellUpdateOrders, false);
  }
  prevOrders.sequence = recievedOrders.sequence;

  if (orderChanged) {
    const changedOrderBook: sentOrderBook = {
      marketId: marketId,
      buys: prevOrders.buys,
      sells: prevOrders.sells,
    };
    io.to(marketId).emit("orderbook", changedOrderBook);
  }
};

export { getCompleteOrderBook, getUpdatedOrderBook };
