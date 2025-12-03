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
    origin: "https://falq-temp.vercel.app/",
    // origin: "http://localhost:5173",
    credentials: true,
  },
});

const port = process.env.port || 3000;
httpServer.listen(port, () => {
  initializeOrderBooks();
  startBackgroundJobs();
  console.log(`Server running on ${port}`);
});

listenWSEvents(io);
export default io;
