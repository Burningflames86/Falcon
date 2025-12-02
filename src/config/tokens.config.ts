import { StringValue } from "ms";

export const sessionTokenActivationDuration = {
  expiresInString: "15min" as StringValue,
  maxAgeMiliSeconds: 15 * 60 * 1000,
};

export const refreshTokenActivationDuration = {
  expiresInString: "1hr" as StringValue,
  maxAgeMiliSeconds: 1 * 60 * 60 * 1000,
};

export const tokensToWalletAddress = new Map<string, string>();
