import { Request, Response } from "express";

import { getInjectiveAddress } from "@injectivelabs/sdk-ts";
import { AuthBaseAccount } from "@injectivelabs/sdk-ts";
import { getStdFee, BigNumber } from "@injectivelabs/utils";

import { User } from "../types/auth.types";
import {
  chainGrpcAuthApi,
  FALQ_INJ_ADDRESS,
} from "../config/transactions.config";
import { DENOMS } from "../types/transactions.types";

import {
  calculateMaxMarketLeverage,
  calculateWorstPrice,
  createCancelLimitOrderMsg,
  createEip712DerivativeLimitMessage,
  createEip712DerivativeMarketMessage,
  createEip712SendMessage,
  fetchCurrentMarketInfo,
  getCurrentFalqFee,
  getTokensBalanceOfWallet,
  signAndBroadCastTransaction,
  validateFundsRequestPayload,
  validateMarketPosition,
  validateMarketRequestPayload,
  validateOrderHash,
  validateQuantityAndNotional,
  validateQuantityAndMargin,
  validateSlippage,
  verifyOpenLimitOrder,
} from "../utils/transactions.utils";

import { ExpressError } from "../errors/customErrors";
import { config } from "dotenv";
import { calculateMinPriceTickSize } from "../utils/orderbook.utils";
import { BLOCK_PERSISTENCE_THRESHOLD_MILISECONDS } from "../config/blocks.config";
import { getLatestBlock } from "../utils/blocks.utils";
import { BigNumberInBase } from "@injectivelabs/utils";

config();

const getAccountAndBlockInfo = async (walletAccountAddressInj: string) => {
  let baseAccount: AuthBaseAccount;
  try {
    ({ baseAccount } = await chainGrpcAuthApi.fetchAccount(
      walletAccountAddressInj,
    ));
  } catch (err: any) {
    if (err.message.endsWith("not found"))
      throw new ExpressError("Wallet has not been activated on-chain", 404);
    throw new ExpressError(err.message);
  }
  const { accountNumber, sequence, pubKey } = baseAccount;
  const { blockTimeOutHeight: timeoutHeight } = await getLatestBlock({
    blockPersistenceThresholdMiliseconds:
      BLOCK_PERSISTENCE_THRESHOLD_MILISECONDS.transaction,
  });

  return {
    accountNumber,
    sequence,
    pubKeyBase64: pubKey?.key,
    timeoutHeight,
  };
};

export const transferFunds = async (req: Request, res: Response) => {
  const { token } = req.query;
  let { recieverAddress, amount } = req.body;
  const { walletAccountAddress, organizationId }: User =
    res.locals.userWalletInfo;

  try {
    validateFundsRequestPayload({
      token: token as string,
      recieverAddress,
      amount,
    });
  } catch (err: any) {
    throw new ExpressError(err.message, 422);
  }

  amount = BigNumber(amount);

  const falqFee = await getCurrentFalqFee(token as string);
  const stdFee = getStdFee().amount[0].amount;

  const walletAccountAddressInj = getInjectiveAddress(walletAccountAddress);
  const tokenDenom = DENOMS[token as string];

  const { injBalance, tokenBalance } = await getTokensBalanceOfWallet(
    walletAccountAddressInj,
    tokenDenom,
  );

  if (tokenBalance.isLessThanOrEqualTo(amount))
    throw new ExpressError("Insufficient funds for withdrawal", 402);
  if (
    (token == "inj" &&
      amount.plus(falqFee).plus(stdFee).isGreaterThanOrEqualTo(tokenBalance)) ||
    amount.plus(falqFee).isGreaterThanOrEqualTo(tokenBalance)
  )
    throw new ExpressError("Insuffient platform fee", 402);
  if (injBalance.isLessThanOrEqualTo(stdFee))
    throw new ExpressError("Insuffient network fee", 402);

  const { accountNumber, sequence, timeoutHeight, pubKeyBase64 } =
    await getAccountAndBlockInfo(walletAccountAddressInj);

  const fundTransferMessage = createEip712SendMessage(
    tokenDenom,
    amount.toString(),
    walletAccountAddressInj,
    recieverAddress,
  );
  const falqFeeMessage = createEip712SendMessage(
    tokenDenom,
    falqFee.toFixed(),
    walletAccountAddressInj,
    FALQ_INJ_ADDRESS,
  );

  const txResponse = await signAndBroadCastTransaction({
    msgs: [fundTransferMessage, falqFeeMessage],
    accountNumber,
    sequence,
    timeoutHeight,
    organizationId,
    walletAccountAddress,
    pubKeyBase64,
  });

  return res.json({ success: true, txHash: txResponse.txHash });
};

export const createMarketOrder = async (req: Request, res: Response) => {
  const { side, marketId } = req.query;
  const { slippage, margin, quantity } = req.body;
  const { walletAccountAddress, organizationId }: User =
    res.locals.userWalletInfo;

  try {
    validateMarketRequestPayload({
      side: side as string,
      marketId: marketId as string,
      margin,
      quantity,
    });
    validateSlippage(slippage);
  } catch (err: any) {
    console.log("error");
    throw new ExpressError(err.message, 422);
  }

  const marketIdString = marketId! as string;
  const walletAccountAddressInj = getInjectiveAddress(walletAccountAddress);

  const minPriceTickSize = calculateMinPriceTickSize(marketIdString);

  const worstPrice = await calculateWorstPrice({
    marketId: marketIdString,
    minPriceTickSize,
    side: side as string,
    slippage,
  });

  const { initialMarginRatio, minQuantityTickSize, minNotional } =
    await fetchCurrentMarketInfo(marketIdString);

  const maxLeverage = await calculateMaxMarketLeverage({
    worstPrice,
    initialMarginRatio,
    marketId: marketIdString,
    isBuy: side === "BUY",
  });

  const falqFee = await getCurrentFalqFee("usdt");
  const stdFee = getStdFee().amount[0].amount;

  const { injBalance, tokenBalance: usdtBalance } =
    await getTokensBalanceOfWallet(walletAccountAddressInj, DENOMS["usdt"]);

  if (injBalance.isLessThanOrEqualTo(stdFee))
    throw new ExpressError("Insufficient network fee", 402);
  if (falqFee.isGreaterThanOrEqualTo(usdtBalance))
    throw new ExpressError("Insufficient platform fee", 402);

  try {
    await validateQuantityAndMargin({
      quantity,
      margin,
      minQuantityTickSize,
      minNotional,
      worstPrice,
      leverage: maxLeverage,
      usdtBalance,
      falqFee,
    });
  } catch (err: any) {
    throw new ExpressError(err.message, 402);
  }

  const { accountNumber, sequence, timeoutHeight, pubKeyBase64 } =
    await getAccountAndBlockInfo(walletAccountAddressInj);

  const derivativeMarketMessage = createEip712DerivativeMarketMessage({
    walletAccountAddress,
    walletAccountAddressInj,
    worstPrice,
    quantity,
    margin,
    orderType: side as string,
    marketId: marketIdString,
  });

  const falqFeeMessage = createEip712SendMessage(
    DENOMS["usdt"],
    falqFee.toFixed(),
    walletAccountAddressInj,
    FALQ_INJ_ADDRESS,
  );

  const txResponse = await signAndBroadCastTransaction({
    msgs: [derivativeMarketMessage, falqFeeMessage],
    accountNumber,
    sequence,
    timeoutHeight,
    pubKeyBase64,
    organizationId,
    walletAccountAddress,
  });

  console.log("CREATE MARKET ORDER RESPONSE");
  return res.json({ success: true, txHash: txResponse.txHash });
};

export const closeMarketOrder = async (req: Request, res: Response) => {
  const { side, marketId } = req.query;
  const { slippage, quantity } = req.body;
  const { walletAccountAddress, organizationId }: User =
    res.locals.userWalletInfo;

  try {
    validateMarketRequestPayload({
      side: side as string,
      marketId: marketId as string,
      margin: "0",
      quantity,
    });
    validateSlippage(slippage);
  } catch (err: any) {
    throw new ExpressError(err.message, 422);
  }

  const marketIdString = marketId! as string;
  const walletAccountAddressInj = getInjectiveAddress(walletAccountAddress);

  const { minQuantityTickSize, minNotional } =
    await fetchCurrentMarketInfo(marketIdString);

  const oppositeSide = (side as string) === "BUY" ? "SELL" : "BUY";
  const minPriceTickSize = calculateMinPriceTickSize(marketIdString);

  const worstPrice = await calculateWorstPrice({
    marketId: marketIdString,
    minPriceTickSize,
    side: oppositeSide,
    slippage,
  });

  try {
    validateQuantityAndNotional({
      minQuantityTickSize,
      quantity: BigNumber(quantity),
      minNotional,
      worstPrice,
    });
    await validateMarketPosition({
      marketId: marketIdString,
      quantity,
      walletAccountAddress,
      walletAccountAddressInj,
      side: side as string,
    });
  } catch (err: any) {
    throw new ExpressError(err.message, 402);
  }

  const falqFee = await getCurrentFalqFee("usdt");
  const stdFee = getStdFee().amount[0].amount;

  const { injBalance, tokenBalance: usdtBalance } =
    await getTokensBalanceOfWallet(walletAccountAddressInj, DENOMS["usdt"]);

  if (injBalance.isLessThanOrEqualTo(stdFee))
    throw new ExpressError("Insufficient network fee", 402);
  if (falqFee.isGreaterThanOrEqualTo(usdtBalance))
    throw new ExpressError("Insufficient platform fee", 402);

  const { accountNumber, sequence, timeoutHeight, pubKeyBase64 } =
    await getAccountAndBlockInfo(walletAccountAddressInj);

  const derivativeMarketMessage = createEip712DerivativeMarketMessage({
    walletAccountAddress,
    walletAccountAddressInj,
    worstPrice,
    quantity,
    margin: "0",
    orderType: oppositeSide,
    marketId: marketIdString,
  });

  const falqFeeMessage = createEip712SendMessage(
    DENOMS["usdt"],
    falqFee.toFixed(),
    walletAccountAddressInj,
    FALQ_INJ_ADDRESS,
  );

  const txResponse = await signAndBroadCastTransaction({
    msgs: [derivativeMarketMessage, falqFeeMessage],
    accountNumber,
    sequence,
    timeoutHeight,
    pubKeyBase64,
    organizationId,
    walletAccountAddress,
  });

  console.log("CLOSE MARKET ORDER RESPONSE");
  return res.json({ success: true, txHash: txResponse.txHash });
};

export const createLimitOrder = async (req: Request, res: Response) => {
  const { side, marketId } = req.query;
  const { price, margin, quantity } = req.body;
  const { walletAccountAddress, organizationId }: User =
    res.locals.userWalletInfo;

  try {
    validateMarketRequestPayload({
      side: side as string,
      marketId: marketId as string,
      margin,
      quantity,
    });
    BigInt(price);
  } catch (err: any) {
    throw new ExpressError(err.message, 422);
  }

  const marketIdString = marketId! as string;
  const walletAccountAddressInj = getInjectiveAddress(walletAccountAddress);

  const { initialMarginRatio, minQuantityTickSize, minNotional } =
    await fetchCurrentMarketInfo(marketIdString);

  const maxLeverage = BigNumber(1).dividedBy(initialMarginRatio);

  const falqFee = await getCurrentFalqFee("usdt");
  const stdFee = getStdFee().amount[0].amount;

  const { injBalance, tokenBalance: usdtBalance } =
    await getTokensBalanceOfWallet(walletAccountAddressInj, DENOMS["usdt"]);

  if (injBalance.isLessThanOrEqualTo(stdFee))
    throw new ExpressError("Insufficient network fee", 402);
  if (falqFee.isGreaterThanOrEqualTo(usdtBalance))
    throw new ExpressError("Insufficient platform fee", 402);

  try {
    await validateQuantityAndMargin({
      quantity,
      margin,
      minQuantityTickSize,
      minNotional,
      worstPrice: BigNumber(price),
      leverage: BigNumber(maxLeverage),
      usdtBalance,
      falqFee,
    });
  } catch (err: any) {
    throw new ExpressError(err.message, 402);
  }

  const { accountNumber, sequence, timeoutHeight, pubKeyBase64 } =
    await getAccountAndBlockInfo(walletAccountAddressInj);

  const derivativeLimitMessage = createEip712DerivativeLimitMessage({
    walletAccountAddress,
    walletAccountAddressInj,
    price,
    quantity,
    margin,
    orderType: side as string,
    marketId: marketIdString,
  });

  const falqFeeMessage = createEip712SendMessage(
    DENOMS["usdt"],
    falqFee.toFixed(),
    walletAccountAddressInj,
    FALQ_INJ_ADDRESS,
  );

  const txResponse = await signAndBroadCastTransaction({
    msgs: [derivativeLimitMessage, falqFeeMessage],
    accountNumber,
    sequence,
    timeoutHeight,
    pubKeyBase64,
    organizationId,
    walletAccountAddress,
  });

  return res.json({ success: true, txHash: txResponse.txHash });
};

export const cancelLimitOrder = async (req: Request, res: Response) => {
  const { side, marketId } = req.query;
  const { orderHash } = req.body;
  const { walletAccountAddress, organizationId }: User =
    res.locals.userWalletInfo;
  const walletAccountAddressInj = getInjectiveAddress(walletAccountAddress);

  try {
    validateMarketRequestPayload({
      side: side as string,
      marketId: marketId as string,
      margin: "0",
      quantity: 0,
    });
    validateOrderHash(orderHash);
  } catch (err: any) {
    throw new ExpressError(err.message, 422);
  }

  const marketIdString = marketId! as string;
  try {
    await verifyOpenLimitOrder({
      marketId: marketIdString,
      orderHash,
      side: side as string,
      walletAccountAddress,
      walletAccountAddressInj,
    });
  } catch (err: any) {
    throw new ExpressError(err.message, 404);
  }
  const falqFee = await getCurrentFalqFee("usdt");
  const stdFee = getStdFee().amount[0].amount;

  const { injBalance, tokenBalance: usdtBalance } =
    await getTokensBalanceOfWallet(walletAccountAddressInj, DENOMS["usdt"]);

  if (injBalance.isLessThanOrEqualTo(stdFee))
    throw new ExpressError("Insufficient network fee", 402);
  if (falqFee.isGreaterThanOrEqualTo(usdtBalance))
    throw new ExpressError("Insufficient platform fee", 402);

  const { accountNumber, sequence, timeoutHeight, pubKeyBase64 } =
    await getAccountAndBlockInfo(walletAccountAddressInj);

  const orderCancelMessage = createCancelLimitOrderMsg({
    marketId: marketIdString,
    orderHash,
    walletAccountAddress,
    walletAccountAddressInj,
  });

  const falqFeeMessage = createEip712SendMessage(
    DENOMS["usdt"],
    falqFee.toFixed(),
    walletAccountAddressInj,
    FALQ_INJ_ADDRESS,
  );

  const txResponse = await signAndBroadCastTransaction({
    msgs: [orderCancelMessage, falqFeeMessage],
    accountNumber,
    sequence,
    timeoutHeight,
    pubKeyBase64,
    organizationId,
    walletAccountAddress,
  });

  return res.json({ success: true, txHash: txResponse.txHash });
};
