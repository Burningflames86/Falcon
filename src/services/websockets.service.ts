import { Server, Socket } from "socket.io";

import { sentOrderBook } from "../types/orderbook.types";
import { MarketDataError } from "../types/websocket.types";

import { joinDerivativeRooms } from "../controllers/websockets.controller";
import { changeOrderBookSteps } from "../controllers/orderbook.controllers";

const listenWSEvents = (io: Server) => {
  io.on("connection", (socket: Socket) => {
    socket.on(
      "join-derivative-room",
      (
        marketId: string,
        callback?: (response: sentOrderBook | MarketDataError) => void
      ) => joinDerivativeRooms(io, socket, marketId, callback)
    );
    socket.on(
      "change-orderbook-step",
      (
        marketId: string,
        step: number,
        callback?: (Response: sentOrderBook | MarketDataError) => void
      ) => changeOrderBookSteps(socket, marketId, step, callback)
    );
  });
};

export default listenWSEvents;
