import { Response } from "express";

import { TokenType, UserTokenPayload } from "../types/tokens.types";
import jwt, { JwtPayload } from "jsonwebtoken";
import { StringValue } from "ms";
import {
  sessionTokenActivationDuration,
  refreshTokenActivationDuration,
} from "../config/tokens.config";

const generateJWT = (payload: UserTokenPayload): string => {
  let secretKey: string;
  let expiresIn: StringValue;
  if (payload.tokenType == "sessionToken") {
    secretKey = process.env.JWT_SESSION_SECRET_KEY as string;
    expiresIn = sessionTokenActivationDuration.expiresInString;
  } else {
    secretKey = process.env.JWT_REFRESH_SECRET_KEY as string;
    expiresIn = refreshTokenActivationDuration.expiresInString;
  }
  return jwt.sign(payload, secretKey, { expiresIn });
};

const validateToken = (
  token: string,
  tokenType: TokenType,
): UserTokenPayload => {
  const secretKey =
    tokenType == "sessionToken"
      ? process.env.JWT_SESSION_SECRET_KEY
      : process.env.JWT_REFRESH_SECRET_KEY;
  const payload: JwtPayload & UserTokenPayload = jwt.verify(
    token,
    secretKey as string,
  ) as JwtPayload & UserTokenPayload;
  delete payload.exp;
  delete payload.iat;
  return { ...payload, tokenType };
};

const createJwtCookies = ({
  tokenPayload,
  res,
}: {
  tokenPayload: UserTokenPayload;
  res: Response;
}) => {
  const sessionToken = generateJWT({
    ...tokenPayload,
    tokenType: TokenType.session,
  });
  const refreshToken = generateJWT({
    ...tokenPayload,
    tokenType: TokenType.refresh,
  });

  res.cookie("sessionToken", sessionToken, {
    sameSite: "strict",
    httpOnly: true,
    secure: true,
    maxAge: sessionTokenActivationDuration.maxAgeMiliSeconds,
  });
  res.cookie("refreshToken", refreshToken, {
    sameSite: "strict",
    httpOnly: true,
    secure: true,
    maxAge: refreshTokenActivationDuration.maxAgeMiliSeconds,
  });
};

export { generateJWT, validateToken, createJwtCookies };
