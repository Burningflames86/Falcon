import { IndexerDerivativeStreamTransformer } from "@injectivelabs/sdk-ts";
import { OrderBook, Orders } from "../types/orderbook.types";
import { sentOrderBook } from "../types/orderbook.types";
import { SocketClientEvents, SocketError } from "../types/websocket.types";

import {
  topMarketIds,
  remainingMarketIds,
  markets,
} from "../config/markets.config";

import io from "../index";

import {
  modifyBestOrders,
  getBestUpdatedOrders,
  fetchOrderBookOfNewMarket,
} from "../utils/orderbook.utils";
import { Socket } from "socket.io";
import {
  deleteUnusedStepRooms,
  removeFromAllStepRooms,
} from "../utils/websocket.utils";
import {
  remainingOrderBooks,
  topOrderBooks,
  // orderBookInitialized,
  initializedTopMarkets,
  orderBookInitialized,
} from "../config/orderbook.config";
import { monitorTopOrderbooks } from "../jobs/orderbook.jobs";

const getCompleteOrderBook = (
  receivedOrderBook: ReturnType<
    typeof IndexerDerivativeStreamTransformer.orderbookV2StreamCallback
  >,
  orderBooks: OrderBook,
) => {
  const recievedOrders = receivedOrderBook.orderbook;
  if (!recievedOrders) return;

  const marketId = receivedOrderBook.marketId;

  if (!orderBooks[marketId]) {
    const oracleScaleFactor: number = Math.pow(
      10,
      markets[marketId].oracleScaleFactor,
    );
    const minPriceTickSize: number =
      markets[marketId].minPriceTickSize * oracleScaleFactor;
    orderBooks[marketId] = {
      [minPriceTickSize]: { buys: [], sells: [] },
      sequence: 0,
      timestamp: Number(receivedOrderBook.timestamp),
    };
  }
  const prevOrders = orderBooks[marketId];
  const newBuysOrders = recievedOrders.buys;
  const newSellOrders = recievedOrders.sells;

  for (const [step, orders] of Object.entries(prevOrders))
    if (typeof orders != "number") {
      modifyBestOrders(orders.buys, newBuysOrders, Number(step), true);
      modifyBestOrders(orders.sells, newSellOrders, Number(step), false);
    }
  orderBookInitialized.isInitialized =
    initializedTopMarkets.size == topMarketIds.length;

  prevOrders.sequence = recievedOrders.sequence;
  prevOrders.timestamp = Number(receivedOrderBook.timestamp);

  if (topMarketIds.includes(marketId)) {
    initializedTopMarkets.add(marketId);
    if (
      initializedTopMarkets.size == topMarketIds.length &&
      orderBookInitialized.isInitialized == false
    ) {
      console.log("Ready For Clients");
      monitorTopOrderbooks();
    }
    orderBookInitialized.isInitialized =
      initializedTopMarkets.size == topMarketIds.length;
  }
};

const getUpdatedOrderBook = (
  receivedOrderBook: ReturnType<
    typeof IndexerDerivativeStreamTransformer.orderbookV2StreamCallback
  >,
  orderBooks: OrderBook,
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
  const newBuysOrders = recievedOrders.buys;
  const newSellOrders = recievedOrders.sells;

  const changedStepOrders: Set<string> = new Set();

  if (newBuysOrders.length)
    for (const [step, orders] of Object.entries(prevOrders))
      if (typeof orders != "number") {
        const {
          changeInOrders: changeInBuyOrders,
          newBestUpdatedOrders: newBestBuyUpdatedOrders,
        } = getBestUpdatedOrders(
          orders.buys,
          newBuysOrders,
          Number(step),
          true,
        );
        if (changeInBuyOrders) {
          orders.buys.length = 0;
          orders.buys.push(...newBestBuyUpdatedOrders);
          changedStepOrders.add(step);
        }
      }

  if (newSellOrders.length)
    for (const [step, orders] of Object.entries(prevOrders))
      if (typeof orders != "number") {
        const {
          changeInOrders: changeInSellOrders,
          newBestUpdatedOrders: newBestSellUpdatedOrders,
        } = getBestUpdatedOrders(
          orders.sells,
          newSellOrders,
          Number(step),
          false,
        );
        if (changeInSellOrders) {
          orders.sells.length = 0;
          orders.sells.push(...newBestSellUpdatedOrders);
          changedStepOrders.add(step);
        }
      }

  prevOrders.sequence = recievedOrders.sequence;
  prevOrders.timestamp = Number(receivedOrderBook.timestamp);

  changedStepOrders.forEach((step) => {
    const stepSize = Number(step);
    const changedOrderBook: sentOrderBook = {
      marketId,
      buys: prevOrders[stepSize].buys,
      sells: prevOrders[stepSize].sells,
    };
    io.to(`${marketId}_${step}`).emit("orderbook", changedOrderBook);
  });
};

const changeOrderBookSteps = async (
  socket: Socket,
  marketId: string,
  step: number,
  callback?: (response: sentOrderBook | SocketError) => void,
) => {
  const event = SocketClientEvents.ChangeStep;

  const isRoomIdInTopMarket = topMarketIds.includes(marketId);
  const isRoomIdInRemainingMarket = remainingMarketIds.includes(marketId);
  if (!isRoomIdInTopMarket && !isRoomIdInRemainingMarket) {
    if (callback)
      callback({
        event,
        error: true,
        code: "INVALID_MARKET_ID",
        msg: "The marketId provided is invalid",
      });
    socket.disconnect();
    return;
  }
  if (!socket.rooms.has(marketId)) {
    if (callback)
      callback({
        event,
        error: true,
        code: "ROOM_NOT_ASSIGNED",
        msg: "Derivative Room is not assigned",
      });
    // socket.disconnect();
    return;
  }
  const oracleScaleFactor = Math.pow(10, markets[marketId].oracleScaleFactor);
  const minStep = markets[marketId].minPriceTickSize * oracleScaleFactor;
  const validSteps = [];

  let stepSize = minStep;
  if (stepSize < 0.1 * oracleScaleFactor)
    while (stepSize <= 1 * oracleScaleFactor) {
      validSteps.push(stepSize);
      stepSize *= 10;
    }
  else
    while (stepSize <= 100 * oracleScaleFactor) {
      validSteps.push(stepSize);
      stepSize *= 10;
    }

  if (!validSteps.includes(step)) {
    if (callback)
      callback({
        error: true,
        event: SocketClientEvents.ChangeStep,
        code: "INVALID_STEP_NUMBER",
        msg: "The Step provided is invalid",
      });
    socket.disconnect();
    return;
  }

  const currentRoom = `${marketId}_${step}`;
  let ordersOfNewMarket: { buys: Orders[]; sells: Orders[] } | undefined;

  if (socket.rooms.has(currentRoom)) return;

  const orderBook = isRoomIdInTopMarket
    ? topOrderBooks[marketId]
    : remainingOrderBooks[marketId];

  const stepOrders = orderBook[step];
  if (!stepOrders)
    ordersOfNewMarket = await fetchOrderBookOfNewMarket(
      marketId,
      isRoomIdInTopMarket ? topOrderBooks : remainingOrderBooks,
      step,
    );

  if (callback)
    callback({
      marketId,
      buys: ordersOfNewMarket ? ordersOfNewMarket.buys : orderBook[step].buys,
      sells: ordersOfNewMarket
        ? ordersOfNewMarket.sells
        : orderBook[step].sells,
    });

  removeFromAllStepRooms(socket, marketId, step, orderBook);
  deleteUnusedStepRooms(io, marketId, orderBook, isRoomIdInTopMarket, minStep);
  socket.join(currentRoom);
};

export { getCompleteOrderBook, getUpdatedOrderBook, changeOrderBookSteps };
