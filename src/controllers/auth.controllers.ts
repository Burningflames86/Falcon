import { Request, Response } from "express";
import { verifySessionJwtSignature } from "@turnkey/crypto";
import { UnauthorizedUserError } from "../errors/customErrors";
import { generateJWT, validateToken } from "../utils.ts/token.utils";

const authorizeUser = async (req: Request, res: Response) => {
  const { turnkeyToken }: { turnkeyToken: string } = req.body;
  try {
    const isTokenValid = await verifySessionJwtSignature(turnkeyToken);
    if (!isTokenValid)
      throw new UnauthorizedUserError("invalid turnkey session token");
  } catch (err) {
    throw new UnauthorizedUserError("invalid turnkey session token");
  }

  const [, payload] = turnkeyToken.split(".");
  const {
    exp: expiry,
    public_key: publicKey,
    session_type: sessionType,
    user_id: userId,
    organization_id: organizationId,
  } = JSON.parse(atob(payload));

  if (!expiry || !publicKey || !sessionType || !userId || !organizationId)
    throw new UnauthorizedUserError(
      "turnkey session token's payload missing required fields"
    );

  if (expiry * 1000 < Date.now())
    throw new UnauthorizedUserError("turnkey session token has expired");

  const sessionToken = generateJWT({
    publicKey,
    sessionType,
    userId,
    organizationId,
    tokenType: "sessionToken",
  });
  const refreshToken = generateJWT({
    publicKey,
    sessionType,
    userId,
    organizationId,
    tokenType: "refreshToken",
  });
  return res.status(201).json({ sessionToken, refreshToken });
};

const createNewTokens = (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader)
    throw new UnauthorizedUserError("missing authorization header");

  const refreshToken: string = authHeader.split("Bearer ")[1];

  let payload;
  try {
    payload = validateToken(refreshToken, "refreshToken");
  } catch (err) {
    throw new UnauthorizedUserError("invalid refresh-token");
  }
  const newRefreshToken = generateJWT(payload);
  const newSessionToken = generateJWT({
    ...payload,
    tokenType: "refreshToken",
  });

  return res.status(201).json({ newSessionToken, newRefreshToken });
};

export { authorizeUser, createNewTokens };
