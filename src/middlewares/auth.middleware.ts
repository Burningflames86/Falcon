import { Request, Response, NextFunction } from "express";
import { validateToken } from "../utils.ts/token.utils";
import { SessionTokenPayload } from "../types/tokens.types";
import { UnauthorizedUserError } from "../errors/customErrors";

const validateSessionToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader)
    throw new UnauthorizedUserError("missing authorization header");
  const sessionToken: string = authHeader.split("Bearer ")[1];
  try {
    const { publicKey, userId, organizationId }: SessionTokenPayload =
      validateToken(sessionToken, "sessionToken") as SessionTokenPayload;
    res.locals.userWalletInfo = { publicKey, userId, organizationId };
    next();
  } catch (err) {
    console.log(err);
    throw new UnauthorizedUserError("invalid session-token");
  }
};

export { validateSessionToken };
