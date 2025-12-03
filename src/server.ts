import express, { Request, Response } from "express";

import authRoutes from "./routes/auth.routes";
import messageRoutes from "./routes/message.routes";
import transactionsRoutes from "./routes/transactions.routes";
import blocksRoutes from "./routes/blocks.routes";

import errorMiddleware from "./middlewares/error.middleware";

import { config } from "dotenv";
import { validateSessionToken } from "./middlewares/auth.middleware";

import cookieParser from "cookie-parser";

import cors from "cors";

config();

const app = express();

app.use(
  cors({
    origin: "https://falq-temp.vercel.app/",
    // origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req: Request, res: Response) => {
  res.json({ hello: "world" });
});

app.use("/auth", authRoutes);
app.use("/message", messageRoutes);
app.use("/transactions", validateSessionToken, transactionsRoutes);
app.use("/blocks", validateSessionToken, blocksRoutes);

app.use(errorMiddleware);

export default app;
