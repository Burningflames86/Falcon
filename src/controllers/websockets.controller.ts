import { Server, Socket } from "socket.io";

import { sentOrderBook } from "../types/orderbook.types";
import { MarketDataError } from "../types/websocket.types";

import {
  topMarketIds,
  remainingMarketIds,
  markets,
} from "../config/markets.config";
import { topOrderBooks, remainingOrderBooks } from "../config/orderbook.config";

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
  marketId: string,
  callback?: (response: sentOrderBook | MarketDataError) => void
) => {
  if (socket.rooms.has(marketId)) return;

  const isRoomIdInTopMarket = topMarketIds.includes(marketId);
  const isRoomIdInRemainingMarket = remainingMarketIds.includes(marketId);

  if (!isRoomIdInTopMarket && !isRoomIdInRemainingMarket) {
    if (callback) {
      callback({
        error: true,
        code: "INVALID_MARKET_ID",
        msg: "The marketId provided is invalid",
      });
    }
    socket.disconnect();
    return;
  }

  const oracleScaleFactor = Math.pow(10, markets[marketId].oracleScaleFactor);
  const minPriceTickSize =
    markets[marketId].minPriceTickSize * oracleScaleFactor;

  let remainingMarketAlreadyExists: boolean = marketId in remainingOrderBooks;
  const isDerviativeMissing =
    isRoomIdInRemainingMarket && !remainingMarketAlreadyExists;
  let isMinStepOrderBookMissing: boolean =
    remainingMarketAlreadyExists &&
    !remainingOrderBooks[marketId][minPriceTickSize];

  if (isDerviativeMissing || isMinStepOrderBookMissing)
    await fetchOrderBookOfNewMarket(
      marketId,
      remainingOrderBooks,
      minPriceTickSize
    );

  if (callback)
    callback({
      marketId,
      buys: isRoomIdInTopMarket
        ? topOrderBooks[marketId][minPriceTickSize].buys
        : remainingOrderBooks[marketId][minPriceTickSize].buys,
      sells: isRoomIdInTopMarket
        ? topOrderBooks[marketId][minPriceTickSize].sells
        : remainingOrderBooks[marketId][minPriceTickSize].sells,
    });

  removeFromAllDerivativeRooms(socket, marketId, {
    ...topOrderBooks,
    ...remainingOrderBooks,
  });

  socket.join(marketId);
  socket.join(`${marketId}_${minPriceTickSize}`);
  io.to(marketId).emit(
    "multiple_trades",
    await sendLatestTrades(marketId, trades)
  );
  startTradesStreaming(marketId);

  const roomsChanged = deleteUnusedDerivativeRooms(
    io,
    remainingOrderBooks,
    trades
  );

  if (roomsChanged || isDerviativeMissing)
    restartRemainingOrderBooksStream(remainingOrderBooks);
};

export { joinDerivativeRooms };
