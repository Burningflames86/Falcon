import { Server, Socket } from "socket.io";

import { Orders, sentOrderBook } from "../types/orderbook.types";
import { SocketClientEvents, SocketError } from "../types/websocket.types";

import {
  topMarketIds,
  remainingMarketIds,
  markets,
} from "../config/markets.config";
import {
  topOrderBooks,
  remainingOrderBooks,
  orderBookInitialized,
} from "../config/orderbook.config";

import { restartRemainingOrderBooksStream } from "../services/orderbook.service";

import {
  deleteUnusedDerivativeRooms,
  removeFromAllDerivativeRooms,
} from "../utils/websocket.utils";

import { trades } from "../config/trades.config";
import { restartTradesStreaming } from "../services/trades.service";
import { fetchOrderBookOfNewMarket } from "../utils/orderbook.utils";
import { sendLatestTrades } from "./trades.controller";

const joinDerivativeRooms = async (
  io: Server,
  socket: Socket,
  marketId: string,
  callback?: (response: sentOrderBook | SocketError) => void,
) => {
  if (socket.rooms.has(marketId) || !orderBookInitialized.isInitialized) return;

  const isRoomIdInTopMarket = topMarketIds.includes(marketId);
  const isRoomIdInRemainingMarket = remainingMarketIds.includes(marketId);

  if (!isRoomIdInTopMarket && !isRoomIdInRemainingMarket) {
    if (callback) {
      callback({
        error: true,
        event: SocketClientEvents.JoinDerivative,
        code: "INVALID_MARKET_ID",
        msg: "The marketId provided is invalid",
      });
    }
    socket.disconnect();
    return;
  }

  let ordersOfNewMarket: { buys: Orders[]; sells: Orders[] } | undefined;

  const oracleScaleFactor = Math.pow(10, markets[marketId].oracleScaleFactor);
  const minPriceTickSize =
    markets[marketId].minPriceTickSize * oracleScaleFactor;

  const remainingMarketAlreadyExists: boolean = marketId in remainingOrderBooks;
  const isMinStepOrderBookMissing: boolean =
    remainingMarketAlreadyExists &&
    !Boolean(remainingOrderBooks[marketId][minPriceTickSize]);

  if (
    isRoomIdInRemainingMarket &&
    (!remainingMarketAlreadyExists || isMinStepOrderBookMissing)
  )
    ordersOfNewMarket = await fetchOrderBookOfNewMarket(
      marketId,
      remainingOrderBooks,
      minPriceTickSize,
    );

  if (callback)
    callback({
      marketId,
      buys: ordersOfNewMarket
        ? ordersOfNewMarket.buys
        : isRoomIdInTopMarket
          ? (topOrderBooks[marketId][minPriceTickSize].buys ?? [])
          : (remainingOrderBooks[marketId][minPriceTickSize].buys ?? []),
      sells: ordersOfNewMarket
        ? ordersOfNewMarket.sells
        : isRoomIdInTopMarket
          ? (topOrderBooks[marketId][minPriceTickSize].sells ?? [])
          : (remainingOrderBooks[marketId][minPriceTickSize].sells ?? []),
    });

  removeFromAllDerivativeRooms(socket, marketId, {
    ...topOrderBooks,
    ...remainingOrderBooks,
  });

  socket.join(marketId);
  socket.join(`${marketId}_${minPriceTickSize}`);

  const { orderBookChanged, tradeMarketDeleted } = deleteUnusedDerivativeRooms(
    io,
    remainingOrderBooks,
    trades,
  );

  if (
    orderBookChanged ||
    (isRoomIdInRemainingMarket && !remainingMarketAlreadyExists)
  )
    restartRemainingOrderBooksStream(remainingOrderBooks);

  const { latestTrades, newTradeMarketAdded } = await sendLatestTrades(
    marketId,
    trades,
  );
  io.to(socket.id).emit("batched_trades", latestTrades);

  if (newTradeMarketAdded || tradeMarketDeleted) restartTradesStreaming(trades);
};

export { joinDerivativeRooms };
