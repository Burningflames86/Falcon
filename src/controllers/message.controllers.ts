import { Request, Response } from "express";
import { getAddress, isAddress } from "viem";
import { ExpressError } from "../errors/customErrors";
import { getOrCreateUsermessage } from "../utils/message.utils";

const getRawMessage = (req: Request, res: Response) => {
  const { address } = req.body;
  if (!isAddress(address))
    throw new ExpressError("Invalid ethereum wallet address", 422);

  const checkSumAddress = getAddress(address);
  const rawMessage = getOrCreateUsermessage(checkSumAddress);
  return res.status(201).json({ message: rawMessage, checkSumAddress });
};

export { getRawMessage };
