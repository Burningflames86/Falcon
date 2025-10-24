interface UserBucketInfo {
  lastTokenFilledAtSecond: number;
  remainingTokens: number;
  tokenFillCount: number;
  tokenFillSeconds: number;
  bucketCapacity: number;
}

type UserBucketMap = Map<string, UserBucketInfo>;
const requestsMap = new Map<string, UserBucketMap>();

const USERS_DELETION_INTERVAL_MINUTES = 15;

export { UserBucketMap, requestsMap, USERS_DELETION_INTERVAL_MINUTES };
