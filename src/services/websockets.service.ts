import { Server, Socket } from "socket.io";

import { sentOrderBook } from "../types/orderbook.types";
import { SocketClientEvents, SocketError } from "../types/websocket.types";

import {
  disconnectWebsocketCleanUp,
  joinDerivativeRooms,
} from "../controllers/websockets.controller";
import { changeOrderBookSteps } from "../controllers/orderbook.controllers";

import { rateLimiter } from "../utils/limiter.utils";
import { startMarkPriceStreaming } from "./markprice.service";

import {
  authenticateSocketClient,
  getNewUsersPortfolio,
  registerWalletConnection,
  websocketConnectionRateLimiter,
} from "../middlewares/websocket.middleware";

const listenWSEvents = async (io: Server) => {
  io.use(websocketConnectionRateLimiter);
  io.use(registerWalletConnection);

  io.on("connection", async (socket: Socket) => {
    startMarkPriceStreaming();
    getNewUsersPortfolio(socket);

    const userIP = socket.handshake.address;
    socket.use((packet, next) => {
      authenticateSocketClient(socket, next);
      next();
    });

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
        else if (callback) {
          console.log(
            `RATE_LIMITED IP:${userIP} HAS BEEN RATE LIMITED FOR JOIN-DERIVATIVE-ROOMS, RETRY AFTER ${retryAfterSeconds} SECONDS`,
          );
          callback({
            error: true,
            code: "RATE_LIMITED",
            msg: `You have been rate limited for ${retryAfterSeconds}seconds.`,
            event: SocketClientEvents.JoinDerivative,
            retryAfterSeconds,
          });
        }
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
        else if (callback) {
          console.log(
            `RATE_LIMITED IP:${userIP} HAS BEEN RATE LIMITED FOR CHANGE-STEP-ROOMS, RETRY AFTER ${retryAfterSeconds} SECONDS`,
          );
          callback({
            error: true,
            code: "RATE_LIMITED",
            msg: `You have been rate limited for ${retryAfterSeconds}seconds.`,
            event: SocketClientEvents.ChangeStep,
            retryAfterSeconds,
          });
        }
      },
    );
    socket.on("disconnect", async () => disconnectWebsocketCleanUp(io, socket));
  });
};

export default listenWSEvents;
