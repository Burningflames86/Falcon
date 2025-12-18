import { BLOCK_TIMEOUT_HEIGHT, latestBlock } from "../config/blocks.config";
import { chainRestTendermintApi } from "../config/transactions.config";

import { BigNumber } from "@injectivelabs/utils";

export const getLatestBlock = async ({
  blockPersistenceThresholdMiliseconds,
}: {
  blockPersistenceThresholdMiliseconds: number;
}) => {
  const currTime = BigNumber(Date.now());
  if (
    currTime
      .plus(blockPersistenceThresholdMiliseconds)
      .isGreaterThanOrEqualTo(latestBlock.expiryMiliseconds)
  ) {
    const { header } = await chainRestTendermintApi.fetchLatestBlock();
    const newBlockHeight = BigNumber(header.height);
    const newTimeoutHeight = newBlockHeight.plus(BLOCK_TIMEOUT_HEIGHT);
    const newExpiryMiliseconds = currTime.plus(600 * BLOCK_TIMEOUT_HEIGHT); // 0.6s is the average time for block to be mined
    latestBlock.currentBlockHeight = newBlockHeight;
    latestBlock.blockTimeOutHeight = newTimeoutHeight;
    latestBlock.expiryMiliseconds = newExpiryMiliseconds;
    console.log(
      `Fetched Latest Block : \nBLOCK HEIGHT: ${newBlockHeight}\nBLOCK TIMEOUT HEIGHT: ${newTimeoutHeight}`,
    );
  }
  return latestBlock;
};
