import express, { Request, Response } from "express";
import authorizeUser from "./routes/auth.routes";
import errorMiddleware from "./middlewares/error.middleware";

import { config } from "dotenv";
import { validateSessionToken } from "./middlewares/auth.middleware";
import UserWalletInfo from "./types/auth.types";

config();

const app = express();

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.json({ hello: "world" });
});

app.use("/auth", authorizeUser);
app.use(errorMiddleware);

export default app;
