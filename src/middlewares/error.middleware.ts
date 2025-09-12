import { ExpressError, UnauthorizedUserError } from "../errors/customErrors";
import { NextFunction, Request, Response } from "express";

const errorMiddleware = (
  err: ExpressError | UnauthorizedUserError,
  req: Request,
  res: Response,
  next: NextFunction
) => res.status(err.statusCode || 500).json({ msg: err.message });

export default errorMiddleware;
