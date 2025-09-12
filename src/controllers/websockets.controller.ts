import { Server, Socket } from "socket.io";

import { OrderBook, sentOrderBook } from "../types/orderbook.types";
import { MarketDataError } from "../types/websocket.types";

import {
  topOrderBooks,
  remainingOrderBooks,
  topMarketIds,
  remainingMarketIds,
} from "../config/orderbook.config";

import { restartRemainingOrderBooksStream } from "../services/orderbook.service";

import {
  deleteUnusedDerivativeRooms,
  removeFromAllDerivativeRooms,
} from "../utils.ts/websocket.utils";

import { sendLatestTrades } from "./trades.controller";
import { trades } from "../config/trades.config";
import { startTradesStreaming } from "../services/trades.service";
import { fetchOrderBookOfNewMarket } from "../utils.ts/orderbook.utils";

const joinDerivativeRooms = async (
  io: Server,
  socket: Socket,
  roomId: string,
  callback?: (response: sentOrderBook | MarketDataError) => void
) => {
  if (socket.rooms.has(roomId)) return;

  const isRoomIdInTopMarket = topMarketIds.includes(roomId);
  const isRoomIdInRemainingMarket = remainingMarketIds.includes(roomId);

  if (!isRoomIdInTopMarket && !isRoomIdInRemainingMarket) {
    socket.disconnect();
    if (callback) {
      callback({
        error: true,
        code: "INVALID_MARKET_ID",
        msg: "The marketId provided is invalid",
      });
    }
    return;
  }

  removeFromAllDerivativeRooms(
    socket,
    [...Object.keys(topOrderBooks), ...Object.keys(remainingOrderBooks)],
    roomId
  );

  socket.join(roomId);
  io.to(roomId).emit("multiple_trades", await sendLatestTrades(roomId, trades));
  startTradesStreaming(roomId);

  const roomsChanged = deleteUnusedDerivativeRooms(
    io,
    remainingOrderBooks,
    trades
  );
  const isDerviativeMissing =
    isRoomIdInRemainingMarket && !(roomId in remainingOrderBooks);

  if (isDerviativeMissing)
    await fetchOrderBookOfNewMarket(roomId, remainingOrderBooks);

  if (roomsChanged || isDerviativeMissing)
    restartRemainingOrderBooksStream(remainingOrderBooks);

  if (callback)
    callback({
      marketId: roomId,
      buys: isRoomIdInTopMarket
        ? topOrderBooks[roomId].buys
        : remainingOrderBooks[roomId].buys,
      sells: isRoomIdInTopMarket
        ? topOrderBooks[roomId].sells
        : remainingOrderBooks[roomId].sells,
    });
};

export { joinDerivativeRooms };
