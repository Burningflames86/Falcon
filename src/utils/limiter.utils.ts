import { UserBucketMap, requestsMap } from "../config/limiter.config";

const rateLimiter = (
  event: string,
  userIp: string,
  tokenFillCount: number,
  tokenFillSeconds: number,
  bucketCapacity: number,
): { success: boolean; retryAfterSeconds: number } => {
  const currRequestAtSecond = Math.floor(Date.now() / 1000);

  const userBucketMap = requestsMap.get(event);
  if (!userBucketMap) {
    const userMap: UserBucketMap = new Map();
    userMap.set(userIp, {
      lastTokenFilledAtSecond: currRequestAtSecond,
      remainingTokens: bucketCapacity,
      bucketCapacity,
      tokenFillCount,
      tokenFillSeconds,
    });
    requestsMap.set(event, userMap);
    return { success: true, retryAfterSeconds: 0 };
  }

  const currUser = userBucketMap.get(userIp);
  if (!currUser) {
    userBucketMap.set(userIp, {
      lastTokenFilledAtSecond: currRequestAtSecond,
      remainingTokens: bucketCapacity,
      bucketCapacity,
      tokenFillCount,
      tokenFillSeconds,
    });
    return { success: true, retryAfterSeconds: 0 };
  }

  let { lastTokenFilledAtSecond, remainingTokens } = currUser;

  const elapsedTokenFillTime = currRequestAtSecond - lastTokenFilledAtSecond;

  if (elapsedTokenFillTime >= tokenFillSeconds) {
    const newTokensCount =
      (tokenFillCount / tokenFillSeconds) *
      (elapsedTokenFillTime - (elapsedTokenFillTime % tokenFillSeconds));
    remainingTokens = Math.min(
      remainingTokens + newTokensCount,
      bucketCapacity,
    );
    lastTokenFilledAtSecond = currRequestAtSecond;
  }

  if (remainingTokens >= 1) {
    currUser.lastTokenFilledAtSecond = lastTokenFilledAtSecond;
    currUser.remainingTokens = Math.max(remainingTokens - 1, 0);
    return { success: true, retryAfterSeconds: 0 };
  }

  const nextValidRequestAtSecond =
    lastTokenFilledAtSecond + Math.ceil(tokenFillSeconds / tokenFillCount);
  return {
    success: false,
    retryAfterSeconds: nextValidRequestAtSecond - currRequestAtSecond,
  };
};

export { rateLimiter };
