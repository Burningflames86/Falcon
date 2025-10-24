import { Server, Socket } from "socket.io";

import { OrderBook, MarketOrders } from "../types/orderbook.types";
import { TradeRecords } from "../types/trades.types";

const removeFromAllDerivativeRooms = (
  socket: Socket,
  currentRoom: string,
  orderBook: OrderBook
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

const removeFromAllStepRooms = (
  socket: Socket,
  marketId: string,
  currentStep: Number,
  marketOrders: MarketOrders
) => {
  Object.keys(marketOrders)
    .filter((step) => step != "sequence" && step != String(currentStep))
    .forEach((step) => {
      const room = `${marketId}_${step}`;
      if (socket.rooms.has(`${marketId}_${step}`)) socket.leave(room);
    });
};

const deleteUnusedDerivativeRooms = (
  io: Server,
  remainingOrderBooks: OrderBook,
  trades: TradeRecords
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

const deleteUnusedStepRooms = (
  io: Server,
  marketId: string,
  stepOrders: MarketOrders,
  isRoomIdInTopMarket: boolean,
  minStep: number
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

export {
  deleteUnusedDerivativeRooms,
  removeFromAllDerivativeRooms,
  deleteUnusedStepRooms,
  removeFromAllStepRooms,
};
