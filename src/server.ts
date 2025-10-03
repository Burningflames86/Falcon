import express, { Request, Response } from "express";
import authorizeUser from "./routes/auth.routes";
import errorMiddleware from "./middlewares/error.middleware";

import { config } from "dotenv";

config();

const app = express();

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.json({ hello: "world" });
});

app.use("/auth", authorizeUser);
app.use(errorMiddleware);

export default app;
