import { Server, Socket } from "socket.io";

import { sentOrderBook } from "../types/orderbook.types";
import { MarketDataError } from "../types/websocket.types";

import { joinDerivativeRooms } from "../controllers/websockets.controller";

const listenWSEvents = (io: Server) => {
  io.on("connection", (socket: Socket) => {
    socket.on(
      "join-derivative-room",
      (
        roomId: string,
        callback?: (response: sentOrderBook | MarketDataError) => void
      ) => joinDerivativeRooms(io, socket, roomId, callback)
    );
  });
};

export default listenWSEvents;
