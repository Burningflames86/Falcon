import { Server, Socket } from "socket.io";

import { sentOrderBook } from "../types/orderbook.types";
import { SocketClientEvents, SocketError } from "../types/websocket.types";

import { joinDerivativeRooms } from "../controllers/websockets.controller";
import { changeOrderBookSteps } from "../controllers/orderbook.controllers";

import { rateLimiter } from "../utils/limiter.utils";

const listenWSEvents = async (io: Server) => {
  io.on("connection", async (socket: Socket) => {
    const userIP = socket.handshake.address;
    socket.on(
      SocketClientEvents.JoinDerivative,
      async (
        marketId: string,
        callback?: (response: sentOrderBook | SocketError) => void,
      ) => {
        const { success, retryAfterSeconds } = rateLimiter(
          SocketClientEvents.JoinDerivative,
          userIP,
          1,
          2,
          12,
        );
        if (success) await joinDerivativeRooms(io, socket, marketId, callback);
        else if (callback)
          callback({
            error: true,
            code: "RATE_LIMITED",
            msg: `You have been rate limited for ${retryAfterSeconds}seconds.`,
            event: SocketClientEvents.JoinDerivative,
            retryAfterSeconds,
          });
      },
    );
    socket.on(
      SocketClientEvents.ChangeStep,
      async (
        marketId: string,
        step: number,
        callback?: (Response: sentOrderBook | SocketError) => void,
      ) => {
        const { success, retryAfterSeconds } = rateLimiter(
          SocketClientEvents.ChangeStep,
          userIP,
          1,
          1,
          10,
        );
        if (success)
          await changeOrderBookSteps(socket, marketId, step, callback);
        else if (callback)
          callback({
            error: true,
            code: "RATE_LIMITED",
            msg: `You have been rate limited for ${retryAfterSeconds}seconds.`,
            event: SocketClientEvents.ChangeStep,
            retryAfterSeconds,
          });
      },
    );
  });
};

export default listenWSEvents;
