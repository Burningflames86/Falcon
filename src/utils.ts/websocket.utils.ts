import { Server, Socket } from "socket.io";

import { OrderBook } from "../types/orderbook.types";
import { TradeRecords } from "../types/trades.types";

const removeFromAllDerivativeRooms = (
  socket: Socket,
  orderBooks: string[],
  currentRoom: string
) => {
  orderBooks
    .filter((roomId) => roomId != currentRoom)
    .forEach((marketId) => {
      if (socket.rooms.has(marketId)) socket.leave(marketId);
    });
};

const deleteUnusedDerivativeRooms = (
  io: Server,
  remainingOrderBooks: OrderBook,
  trades: TradeRecords
): boolean => {
  let roomsChanged: boolean = false;
  [
    ...new Set([...Object.keys(remainingOrderBooks), ...Object.keys(trades)]),
  ].forEach((roomId) => {
    const room = io.sockets.adapter.rooms.get(roomId);
    if (!room) {
      delete remainingOrderBooks[roomId];
      delete trades[roomId];
      roomsChanged = true;
    }
  });
  return roomsChanged;
};

export { deleteUnusedDerivativeRooms, removeFromAllDerivativeRooms };
