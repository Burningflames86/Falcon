import "reflect-metadata";

import app from "./server";
import { createServer } from "http";
import { Server } from "socket.io";

import { startBackgroundJobs } from "./jobs";

import { initializeOrderBooks } from "./services/orderbook.service";
import listenWSEvents from "./services/websockets.service";

const httpServer = createServer(app);

import { config } from "dotenv";

config();

const io: Server = new Server(httpServer, {
  upgradeTimeout: 1000,
  cors: {
    origin: ["http://localhost:5173", "https://falq-temp.vercel.app"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

const port = process.env.PORT || 3000;
httpServer.listen(port, () => {
  initializeOrderBooks();
  startBackgroundJobs();
  console.log(`Server running on ${port}`);
});

listenWSEvents(io);
export default io;
