import { Request, Response, NextFunction } from "express";
import { validateToken } from "../utils/token.utils";
import { TokenType, UserTokenPayload } from "../types/tokens.types";
import { UnauthorizedUserError } from "../errors/customErrors";

const validateSessionToken = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { sessionToken } = req.cookies;
  if (!sessionToken) throw new UnauthorizedUserError("missing session token");

  try {
    const { walletAccountAddress, organizationId }: UserTokenPayload =
      validateToken(sessionToken, TokenType.session) as UserTokenPayload;
    res.locals.userWalletInfo = { walletAccountAddress, organizationId };
    next();
  } catch (err) {
    throw new UnauthorizedUserError("invalid session-token");
  }
};

export { validateSessionToken };
