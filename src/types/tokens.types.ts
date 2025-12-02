import { User } from "./auth.types";

enum TokenType {
  session = "sessionToken",
  refresh = "refreshToken",
}
interface UserTokenPayload extends User {
  tokenType: TokenType;
}

export { TokenType, UserTokenPayload };
