import {
  requestsMap,
  USERS_DELETION_INTERVAL_MINUTES,
} from "../config/limiter.config";

const deleteWhiteListedUsers = () =>
  setInterval(
    () => {
      requestsMap.forEach((users) =>
        users.forEach((userBucket, userIp) => {
          const {
            remainingTokens,
            bucketCapacity,
            lastTokenFilledAtSecond,
            tokenFillCount,
            tokenFillSeconds,
          } = userBucket;
          if (remainingTokens >= bucketCapacity) return users.delete(userIp);

          const currRequestSeconds = Math.floor(Date.now() / 1000);
          const elapsedTokenFillTime =
            currRequestSeconds - lastTokenFilledAtSecond;
          const newTokensCount =
            (tokenFillCount / tokenFillSeconds) *
            (elapsedTokenFillTime - (elapsedTokenFillTime % tokenFillSeconds));
          const newRemainingTokens = Math.min(
            remainingTokens + newTokensCount,
            bucketCapacity,
          );
          if (newRemainingTokens >= bucketCapacity) users.delete(userIp);
        }),
      );
    },
    USERS_DELETION_INTERVAL_MINUTES * 60 * 1000,
  );

export { deleteWhiteListedUsers };
