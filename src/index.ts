import app from "./server";
import { createServer } from "http";
import { Server } from "socket.io";

import { startBackgroundJobs } from "./jobs";

import { initializeOrderBooks } from "./services/orderbook.service";
import listenWSEvents from "./services/websockets.service";

const httpServer = createServer(app);

const io: Server = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

httpServer.listen(3000, () => {
  initializeOrderBooks();
  startBackgroundJobs();
  console.log("Server running on 3000");
});

listenWSEvents(io);
export default io;
