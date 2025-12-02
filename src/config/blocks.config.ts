import { BigNumber } from "@injectivelabs/utils";

export const latestBlock = {
  currentBlockHeight: BigNumber(0),
  expiryMiliseconds: BigNumber(0),
  blockTimeOutHeight: BigNumber(0),
};

export const BLOCK_PERSISTENCE_THRESHOLD_MILISECONDS = {
  prefetch: 10000,
  transaction: 7000,
} as const;

export const BLOCK_TIMEOUT_HEIGHT = 230;
