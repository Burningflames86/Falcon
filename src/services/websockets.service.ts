import { Server, Socket } from "socket.io";

import { sentOrderBook } from "../types/orderbook.types";
import { MarketDataError } from "../types/websocket.types";

import { joinDerivativeRooms } from "../controllers/websockets.controller";
import { changeOrderBookSteps } from "../controllers/orderbook.controllers";

const listenWSEvents = async (io: Server) => {
  io.on("connection", async (socket: Socket) => {
    socket.on(
      "join-derivative-room",
      async (
        marketId: string,
        callback?: (response: sentOrderBook | MarketDataError) => void
      ) => await joinDerivativeRooms(io, socket, marketId, callback)
    );
    socket.on(
      "change-orderbook-step",
      async (
        marketId: string,
        step: number,
        callback?: (Response: sentOrderBook | MarketDataError) => void
      ) => await changeOrderBookSteps(socket, marketId, step, callback)
    );
  });
};

export default listenWSEvents;
