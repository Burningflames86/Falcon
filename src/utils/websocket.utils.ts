import { Server, Socket } from "socket.io";

import { OrderBook, MarketOrders } from "../types/orderbook.types";
import { TradeRecords } from "../types/trades.types";

import { validateToken } from "../utils/token.utils";
import { parse } from "cookie";
import { TokenType } from "../types/tokens.types";
import { addressToSids, sidToAddress } from "../config/websocket.config";

export const removeFromAllDerivativeRooms = (
  socket: Socket,
  currentRoom: string,
  orderBook: OrderBook,
) => {
  Object.keys(orderBook)
    .filter((roomId) => roomId != currentRoom)
    .forEach((marketId) => {
      if (socket.rooms.has(marketId)) {
        socket.leave(marketId);
        Object.keys(orderBook[marketId])
          .filter((step) => step != "sequence")
          .forEach((step) => {
            const room = `${marketId}_${step}`;
            if (socket.rooms.has(room)) socket.leave(room);
          });
      }
    });
};

export const removeFromAllStepRooms = (
  socket: Socket,
  marketId: string,
  currentStep: number,
  marketOrders: MarketOrders,
) => {
  Object.keys(marketOrders)
    .filter((step) => step != "sequence" && step != String(currentStep))
    .forEach((step) => {
      const room = `${marketId}_${step}`;
      if (socket.rooms.has(`${marketId}_${step}`)) socket.leave(room);
    });
};

export const deleteUnusedDerivativeRooms = (
  io: Server,
  remainingOrderBooks: OrderBook,
  trades: TradeRecords,
) => {
  let orderBookChanged: boolean = false;
  let tradeMarketDeleted: boolean = false;
  [
    ...new Set([...Object.keys(remainingOrderBooks), ...Object.keys(trades)]),
  ].forEach((roomId) => {
    const room = io.sockets.adapter.rooms.get(roomId);
    if (!room) {
      if (remainingOrderBooks[roomId]) {
        orderBookChanged = true;
        delete remainingOrderBooks[roomId];
      }
      if (trades[roomId]) {
        tradeMarketDeleted = true;
        delete trades[roomId];
      }
    }
  });
  return { orderBookChanged, tradeMarketDeleted };
};

export const deleteUnusedStepRooms = (
  io: Server,
  marketId: string,
  stepOrders: MarketOrders,
  isRoomIdInTopMarket: boolean,
  minStep: number,
) =>
  Object.keys(stepOrders)
    .filter((step) => {
      if (step == "sequence") return;
      if (isRoomIdInTopMarket && step == String(minStep)) return;
    })
    .map((step) => {
      if (!io.sockets.adapter.rooms.get(`${marketId}_${step}`))
        delete stepOrders[Number(step)];
    });

export const validateSessionCookie = (socket: Socket) => {
  try {
    const { sessionToken } = parse(socket.request.headers.cookie!);
    const { walletAccountAddress } = validateToken(
      sessionToken!,
      TokenType.session,
    );
    return walletAccountAddress;
  } catch (err: any) {
    if (err.message?.endsWith("invalid signature"))
      throw new Error("invalid session token", { cause: err });
    throw new Error("session token not found", { cause: err });
  }
};

export const removeSidFromMaps = (
  walletAccountAddress: string,
  sid: string,
) => {
  const sidSet = addressToSids.get(walletAccountAddress);
  if (!sidSet) return;
  sidSet.delete(sid);
  sidToAddress.delete(sid);
  if (sidSet.size <= 0) addressToSids.delete(walletAccountAddress);
};
