import { ExpressError, UnauthorizedUserError } from "../errors/customErrors";
import { NextFunction, Request, Response } from "express";

const errorMiddleware = (
  err: ExpressError | UnauthorizedUserError,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  console.log(err.message);
  return res.status(err.statusCode || 500).json({ msg: err.message });
};

export default errorMiddleware;
