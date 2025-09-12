import {
  SessionTokenPayload,
  RefreshTokenPayload,
  TokenPayload,
} from "../types/tokens.types";
import { sign, verify } from "jsonwebtoken";
import { StringValue } from "ms";
import { SESSION_TOKEN_ACTIVATION_DURATION } from "../config/tokens.config";

const generateJWT = (
  payload: SessionTokenPayload | RefreshTokenPayload
): string => {
  let secretKey: string;
  let expiresIn: StringValue;
  if (payload.tokenType == "sessionToken") {
    secretKey = process.env.JWT_SESSION_SECRET_KEY as string;
    expiresIn = SESSION_TOKEN_ACTIVATION_DURATION;
  } else {
    secretKey = process.env.JWT_REFRESH_SECRET_KEY as string;
    expiresIn = SESSION_TOKEN_ACTIVATION_DURATION;
  }
  return sign(payload, secretKey as string, { expiresIn });
};

const validateToken = (
  jwt: string,
  tokenType: "sessionToken" | "refreshToken"
): SessionTokenPayload | RefreshTokenPayload => {
  const secretKey =
    tokenType == "sessionToken"
      ? process.env.JWT_SESSION_SECRET_KEY
      : process.env.JWT_REFRESH_SECRET_KEY;
  const payload: TokenPayload = verify(
    jwt,
    secretKey as string
  ) as TokenPayload;
  delete payload.exp;
  delete payload.iat;
  return { ...payload, tokenType };
};

export { generateJWT, validateToken };
