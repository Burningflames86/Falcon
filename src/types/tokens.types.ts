import { SessionType } from "@turnkey/sdk-types";
import UserWalletInfo from "./auth.types";

interface TokenPayload extends UserWalletInfo {
  sessionType: SessionType;
  exp?: number;
  iat?: number;
}

interface RefreshTokenPayload extends TokenPayload {
  tokenType: "refreshToken";
}

interface SessionTokenPayload extends TokenPayload {
  tokenType: "sessionToken";
}

export { TokenPayload, SessionTokenPayload, RefreshTokenPayload };
