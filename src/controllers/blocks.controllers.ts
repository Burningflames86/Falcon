import { Request, Response } from "express";
import { BLOCK_PERSISTENCE_THRESHOLD_MILISECONDS } from "../config/blocks.config";
import { getLatestBlock } from "../utils/blocks.utils";

export const prefetchLatestBlock = async (req: Request, res: Response) => {
  const { currentBlockHeight, blockTimeOutHeight, expiryMiliseconds } =
    await getLatestBlock({
      blockPersistenceThresholdMiliseconds:
        BLOCK_PERSISTENCE_THRESHOLD_MILISECONDS.prefetch,
    });

  return res.json({
    currentBlockHeight,
    blockTimeOutHeight,
    expiryMiliseconds,
  });
};
