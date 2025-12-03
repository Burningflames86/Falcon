import { hashTypedData, recoverPublicKey } from "viem";
import {
  Address,
  MsgSend,
  hexToBase64,
  createTransaction,
  createWeb3Extension,
  createTxRawEIP712,
  TxRestApi,
  MsgCreateDerivativeMarketOrder,
  MsgCreateDerivativeLimitOrder,
  MsgCancelDerivativeOrder,
  Msgs,
  SIGN_EIP712_V2,
  TradeDirection,
} from "@injectivelabs/sdk-ts";
import { ChainId, EvmChainId } from "@injectivelabs/ts-types";
import { BigNumber, getStdFee } from "@injectivelabs/utils";

import { Turnkey } from "@turnkey/sdk-server";

import { apiBaseUrl } from "../config/turnkey.config";
import {
  FALQ_INJ_ADDRESS,
  FALQ_TRANSACTION_FEE_UUSD,
  INJ_MARKET_ID,
  restEndpoint,
} from "../config/transactions.config";
import {
  indexerGrpcAccountPortfolioApi,
  indexerGrpcDerivativesApi,
} from "../config/indexerStream.config";
import {
  DENOMS,
  MarketInfo,
  Oracles,
  ORDERTYPES,
} from "../types/transactions.types";

import { InjectiveExchangeV1Beta1Exchange } from "@injectivelabs/core-proto-ts";

import secp256k1 from "secp256k1";
import { config } from "dotenv";
import { markets, topMarketIds } from "../config/markets.config";
import { fetch } from "bun";
import {
  MarkPrice,
  MAX_MARKPRICE_DIFFERENCE_MILISECONDS,
} from "../config/markprice.config";
import { remainingOrderBooks, topOrderBooks } from "../config/orderbook.config";
import { fetchOrderBookOfNewMarket } from "./orderbook.utils";
import { getEip712TypedDataV2 } from "@injectivelabs/sdk-ts";
import { Orders } from "../types/orderbook.types";
import { walletsPortfolio } from "../config/portfolio.config";
import { walletTradesMap } from "../config/walletTrades.config";
import { OrderSide } from "@injectivelabs/ts-types";
import { WalletOrders, WalletPositions } from "../types/walletTrades.types";
import { hasOrdersClosed } from "./walletTrades.utils";
config();

const validateFundsRequestPayload = ({
  token,
  recieverAddress,
  amount,
}: Record<"token" | "recieverAddress" | "amount", string>) => {
  if (!(token in DENOMS)) throw new Error("Invalid token");
  try {
    Address.fromBech32(recieverAddress);
  } catch (err) {
    throw new Error("Invalid Bech32 address");
  }

  try {
    const bigAmount = BigInt(amount);
    if (bigAmount < 0) throw new Error("Invalid amount");
  } catch (err) {
    throw new Error("Invalid amount");
  }
};

const calculateWorstPrice = async ({
  side,
  slippage,
  minPriceTickSize,
  marketId,
}: {
  side: string;
  slippage: number;
  minPriceTickSize: number;
  marketId: string;
}) => {
  const market = topMarketIds.includes(marketId)
    ? topOrderBooks[marketId]
    : remainingOrderBooks[marketId];

  let marketOrderBook: { buys: Orders[]; sells: Orders[] };
  if (!market || !market[minPriceTickSize]) {
    marketOrderBook = await fetchOrderBookOfNewMarket(
      marketId,
      remainingOrderBooks,
      minPriceTickSize,
    );
  } else marketOrderBook = market[minPriceTickSize];

  if (side === "BUY") {
    const worstPrice = BigNumber(marketOrderBook.sells[0].price).times(
      1 + slippage / 100,
    );
    return worstPrice
      .minus(worstPrice.mod(minPriceTickSize))
      .plus(minPriceTickSize);
  }

  const worstPrice = BigNumber(marketOrderBook.buys[0].price).times(
    1 - slippage / 100,
  );
  return worstPrice.minus(worstPrice.mod(minPriceTickSize));
};

const getScaledTokenMarkPrice = async (marketId: string) => {
  const currMarket = MarkPrice.get(marketId);
  const { oracleScaleFactor, oracleSymbol } = markets[marketId];
  const currTime = BigNumber(Date.now());

  let unscaledMarkPrice: BigNumber;
  if (
    !currMarket ||
    currMarket.timeStamp
      .minus(currTime)
      .abs()
      .isGreaterThan(MAX_MARKPRICE_DIFFERENCE_MILISECONDS)
  ) {
    const oracleRes = await fetch(
      "https://sentry.exchange.grpc-web.injective.network/api/exchange/oracle/v1/oracleList",
    );

    const oracleResJson: Oracles = await oracleRes.json();
    const [currToken] = oracleResJson.oracles.filter(
      (token) => token.baseSymbol == oracleSymbol,
    );

    MarkPrice.set(marketId, {
      price: BigNumber(currToken.price),
      timeStamp: currTime,
    });

    unscaledMarkPrice = BigNumber(currToken.price);
  } else unscaledMarkPrice = currMarket.price;

  return unscaledMarkPrice.times(10 ** oracleScaleFactor);
};

const getUnscaledTokenMarkPrice = async (marketId: string) => {
  const currMarket = MarkPrice.get(marketId);
  const { oracleScaleFactor, oracleSymbol } = markets[marketId];
  const currTime = BigNumber(Date.now());

  let unscaledMarkPrice: BigNumber;
  if (
    !currMarket ||
    currMarket.timeStamp
      .minus(currTime)
      .abs()
      .isGreaterThan(MAX_MARKPRICE_DIFFERENCE_MILISECONDS)
  ) {
    const oracleRes = await fetch(
      "https://sentry.exchange.grpc-web.injective.network/api/exchange/oracle/v1/oracleList",
    );

    const oracleResJson: Oracles = await oracleRes.json();
    const [currToken] = oracleResJson.oracles.filter(
      (token) => token.baseSymbol == oracleSymbol,
    );

    MarkPrice.set(marketId, {
      price: BigNumber(currToken.price),
      timeStamp: currTime,
    });

    return BigNumber(currToken.price);
  }

  return currMarket.price;
};

const getCurrentFalqFee = async (token: string) => {
  if (token === "usdt") return FALQ_TRANSACTION_FEE_UUSD;
  const markPrice = await getScaledTokenMarkPrice(INJ_MARKET_ID);
  return FALQ_TRANSACTION_FEE_UUSD.multipliedBy(1e18).dividedToIntegerBy(
    markPrice,
  );
};

const fetchBalance = async (
  walletAccountAddress: string,
  tokenDenom: string,
) => {
  // console.log(`FETCHED BALANCE FOR ${walletAccountAddress}`);
  let injBalance: BigNumber | undefined = undefined;
  let tokenBalance: BigNumber | undefined = undefined;

  const portfolio =
    await indexerGrpcAccountPortfolioApi.fetchAccountPortfolioBalances(
      walletAccountAddress,
    );
  for (const token of portfolio.bankBalancesList) {
    if (token.denom === "inj") injBalance = BigNumber(token.amount);
    if (token.denom === tokenDenom) tokenBalance = BigNumber(token.amount);
    if ((injBalance && tokenBalance) || (injBalance && tokenDenom === "inj"))
      break;
  }
  if (!injBalance) injBalance = BigNumber(0);
  if (!tokenBalance) tokenBalance = BigNumber(0);
  return { injBalance, tokenBalance };
};

const getTokensBalanceOfWallet = async (
  walletAccountAddressInj: string,
  denom: string,
) => {
  let injBalance: BigNumber | undefined = undefined;
  let tokenBalance: BigNumber | undefined = undefined;
  const userPortfolio = walletsPortfolio.get(walletAccountAddressInj);
  if (!userPortfolio || !userPortfolio.get(denom) || !userPortfolio.get("inj"))
    ({ injBalance, tokenBalance } = await fetchBalance(
      walletAccountAddressInj,
      denom,
    ));
  else {
    injBalance = userPortfolio.get("inj")!;
    tokenBalance = userPortfolio.get(denom)!;
  }
  return { injBalance, tokenBalance };
};

const createEip712SendMessage = (
  denom: string,
  amount: string,
  srcInjectiveAddress: string,
  dstInjectiveAddress: string,
) =>
  MsgSend.fromJSON({
    amount: {
      denom,
      amount: amount,
    },
    srcInjectiveAddress,
    dstInjectiveAddress,
  });

const hashEip712Data = (
  messages: Msgs[],
  accountNumber: number,
  sequence: number,
  timeoutHeight: BigNumber,
) => {
  const eip712TypedData = getEip712TypedDataV2({
    msgs: messages,
    tx: {
      accountNumber: accountNumber.toString(),
      sequence: sequence.toString(),
      timeoutHeight: timeoutHeight.toFixed(),
      chainId: ChainId.Mainnet,
    },
    evmChainId: EvmChainId.Mainnet,
  });

  return hashTypedData({
    types: {
      EIP712Domain: [
        { name: "name", type: "string" },
        { name: "version", type: "string" },
        { name: "chainId", type: "uint256" },
        { name: "verifyingContract", type: "address" },
        { name: "salt", type: "string" },
      ],
      Tx: eip712TypedData.types.Tx,
    },
    primaryType: "Tx",
    domain: {
      name: eip712TypedData.domain.name,
      version: eip712TypedData.domain.version,
      chainId: BigInt(1),
      verifyingContract: eip712TypedData.domain
        .verifyingContract as `0x${string}`,
      salt: eip712TypedData.domain.salt,
    },
    message: eip712TypedData.message,
  });
};

const signEIPHashWithTurnkey = async (
  eip712Hash: string,
  walletAccountAddress: string,
  organizationId: string,
) => {
  const delegatedTurnkeyClient = new Turnkey({
    apiBaseUrl,
    defaultOrganizationId: organizationId,
    apiPrivateKey: process.env.TURNKEY_DELEGATED_PRIVATE_KEY!,
    apiPublicKey: process.env.TURNKEY_DELEGATED_PUBLIC_KEY!,
  }).apiClient();

  const { r, s, v } = await delegatedTurnkeyClient.signRawPayload({
    organizationId,
    signWith: walletAccountAddress,
    payload: eip712Hash,
    encoding: "PAYLOAD_ENCODING_HEXADECIMAL",
    hashFunction: "HASH_FUNCTION_NO_OP",
  });

  const vValue = parseInt(v, 16);
  const vNormalized = (vValue < 27 ? vValue + 27 : vValue)
    .toString(16)
    .padStart(2, "0");
  const rHex = r.startsWith("0x") ? r.slice(2) : r;
  const sHex = s.startsWith("0x") ? s.slice(2) : s;
  return `0x${rHex}${sHex}${vNormalized}` as `0x${string}`;
};

const recoverPubKeyBase64 = async (
  eip712Hash: `0x${string}`,
  signature: `0x${string}`,
) => {
  const pubKey = await recoverPublicKey({ hash: eip712Hash, signature });
  const uncompressedKey = Buffer.from(pubKey.slice(2), "hex");
  const publicKeyHex = `0x${Buffer.from(
    secp256k1.publicKeyConvert(uncompressedKey, true),
  ).toString("hex")}`;
  return hexToBase64(publicKeyHex);
};

const createAndBroadcastTransaction = async ({
  messages,
  signature,
  accountNumber,
  sequence,
  pubKey,
  timeoutHeight,
}: {
  messages: Msgs[];
  signature: string;
  accountNumber: number;
  sequence: number;
  pubKey: string;
  timeoutHeight: BigNumber;
}) => {
  const stdFee = getStdFee();
  const { txRaw } = createTransaction({
    message: messages,
    signMode: SIGN_EIP712_V2,
    fee: stdFee,
    pubKey,
    sequence,
    timeoutHeight: timeoutHeight.toNumber(),
    accountNumber,
    chainId: ChainId.Mainnet,
  });

  const web3Extension = createWeb3Extension({
    evmChainId: EvmChainId.Mainnet,
  });

  const txRawEip712 = createTxRawEIP712(txRaw, web3Extension);

  txRawEip712.signatures = [Buffer.from(signature.replace("0x", ""), "hex")];

  const txRestApi = new TxRestApi(restEndpoint);

  const txResponse = await txRestApi.broadcast(txRawEip712);
  return txResponse;
};

const validateMarketRequestPayload = ({
  side,
  marketId,
  margin,
  quantity,
}: {
  side: string;
  marketId: string;
  margin: string;
  quantity: number;
}) => {
  if (!(side in ORDERTYPES)) throw new Error("Invalid side");
  if (!(marketId in markets)) throw new Error("Invalid market id");

  if (typeof quantity != "number" || !Number.isFinite(quantity) || quantity < 0)
    throw new Error("Invalid quantity");

  try {
    const bigMargin = BigInt(margin);
    if (bigMargin < 0) throw new Error("Invalid Margin");
  } catch {
    throw new Error("Invalid Margin");
  }
};

const validateSlippage = (slippage: number) => {
  const SLIPPAGE_DECIMAL_PRECISION = 2;
  const MAX_SLIPPAGE = 100;

  if (
    typeof slippage != "number" ||
    !Number.isFinite(slippage) ||
    countDecimalPlaces(slippage) > SLIPPAGE_DECIMAL_PRECISION ||
    slippage > MAX_SLIPPAGE ||
    slippage < 0
  )
    throw new Error("Invalid slippage");
};

const calculateMaxMarketLeverage = async ({
  worstPrice,
  initialMarginRatio,
  isBuy,
  marketId,
}: {
  worstPrice: BigNumber;
  initialMarginRatio: string;
  isBuy: boolean;
  marketId: string;
}): Promise<BigNumber> => {
  const markPrice = await getScaledTokenMarkPrice(marketId);
  const priceWithMarginRatio = markPrice.times(initialMarginRatio);
  const priceBasedOnOrderSide = isBuy
    ? priceWithMarginRatio.minus(markPrice).plus(worstPrice)
    : priceWithMarginRatio.plus(markPrice).minus(worstPrice);
  return worstPrice.div(priceBasedOnOrderSide);
};

const validateQuantityAndNotional = ({
  minQuantityTickSize,
  quantity,
  minNotional,
  worstPrice,
}: {
  minQuantityTickSize: number;
  // quantity: number;
  minNotional: number;
  worstPrice: BigNumber;
  quantity: BigNumber;
}) => {
  const decimalsInMinQuantityTickSize = countDecimalPlaces(minQuantityTickSize);

  if (
    countDecimalPlaces(quantity) > decimalsInMinQuantityTickSize ||
    quantity.isLessThan(minQuantityTickSize)
  )
    throw new Error(
      `Quantity (${quantity}) can have max decimal digits upto ${decimalsInMinQuantityTickSize} and should be greater than or equal to minQuantityTickSize (${minQuantityTickSize})`,
    );

  const totalNotional = quantity.multipliedBy(worstPrice);
  if (totalNotional.isLessThan(minNotional))
    throw new Error(`Minimum notional should be greater than ${minNotional}`);
};

const validateQuantityAndMargin = async ({
  quantity,
  margin,
  minQuantityTickSize,
  minNotional,
  worstPrice,
  leverage,
  usdtBalance,
  falqFee,
}: {
  quantity: number;
  margin: string;
  minQuantityTickSize: number;
  minNotional: number;
  worstPrice: BigNumber;
  leverage: BigNumber;
  usdtBalance: BigNumber;
  falqFee: BigNumber;
}) => {
  const bigMargin = BigNumber(margin);
  const bigQuantity = BigNumber(quantity);

  const maxAccountQuantity = usdtBalance.times(leverage).div(worstPrice);
  const maxOrderQuantity = bigMargin.times(leverage).div(worstPrice);

  validateQuantityAndNotional({
    minQuantityTickSize,
    quantity: bigQuantity,
    minNotional,
    worstPrice,
  });

  if (maxOrderQuantity.isLessThan(minQuantityTickSize))
    throw new Error(
      `maxOrderQuantity (${maxOrderQuantity}) should be greater than or equal to minQuantityTickSize (${minQuantityTickSize})`,
    );

  if (
    bigQuantity.isGreaterThan(maxAccountQuantity) ||
    bigQuantity.isGreaterThan(maxOrderQuantity)
  )
    throw new Error(
      `Quantity (${bigQuantity}) should be less than both maxAccountQuantity (${maxAccountQuantity}) and maxOrderQuantity (${maxOrderQuantity})`,
    );

  const minMarketMargin = BigNumber(minQuantityTickSize)
    .times(worstPrice)
    .div(leverage);
  const maxOrderMargin = bigQuantity.times(worstPrice).times(leverage);

  if (bigMargin.isGreaterThanOrEqualTo(usdtBalance.plus(falqFee)))
    throw new Error("Insufficient Balance to Place This Order");

  if (
    bigMargin.isLessThan(minMarketMargin) ||
    bigMargin.isGreaterThan(maxOrderMargin)
  )
    throw new Error(
      `Margin must be greater than minMarketMargin (${minMarketMargin}) and less than maxOrderMargin (${maxOrderMargin})`,
    );

  // const totalNotional = bigQuantity.multipliedBy(worstPrice);
  // if (totalNotional.isLessThan(minNotional))
  //   throw new Error(`Minimum notional should be greater than ${minNotional}`);
};

const fetchCurrentMarketInfo = async (marketId: string) => {
  const marketInfoRes = await fetch(
    "https://cdn.jsdelivr.net/gh/InjectiveLabs/injective-lists@master/json/market/derivative/mainnet.json",
  );
  const marketInfoResJson: MarketInfo[] = await marketInfoRes.json();
  const [currMarket] = marketInfoResJson.filter(
    (markets) => markets.marketId === marketId,
  );
  return currMarket;
};

const createEip712DerivativeMarketMessage = ({
  orderType,
  walletAccountAddress,
  walletAccountAddressInj,
  worstPrice,
  quantity,
  margin,
  marketId,
}: {
  orderType: string;
  walletAccountAddress: string;
  walletAccountAddressInj: string;
  worstPrice: BigNumber;
  quantity: number;
  margin: string;
  marketId: string;
}) => {
  return MsgCreateDerivativeMarketOrder.fromJSON({
    marketId,
    margin,
    orderType: ORDERTYPES[
      orderType
    ] as InjectiveExchangeV1Beta1Exchange.OrderType,
    triggerPrice: "0",
    injectiveAddress: walletAccountAddressInj,
    price: worstPrice.toFixed(),
    quantity: quantity.toString(),
    feeRecipient: FALQ_INJ_ADDRESS,
    subaccountId: walletAccountAddress + "0".repeat(23) + 0,
  });
};

const createEip712DerivativeLimitMessage = ({
  orderType,
  walletAccountAddress,
  walletAccountAddressInj,
  price,
  quantity,
  margin,
  marketId,
}: {
  orderType: string;
  walletAccountAddress: string;
  walletAccountAddressInj: string;
  price: string;
  quantity: number;
  margin: string;
  marketId: string;
}) =>
  MsgCreateDerivativeLimitOrder.fromJSON({
    marketId,
    margin,
    orderType: ORDERTYPES[
      orderType
    ] as InjectiveExchangeV1Beta1Exchange.OrderType,
    triggerPrice: "0",
    injectiveAddress: walletAccountAddressInj,
    price,
    quantity: quantity.toString(),
    feeRecipient: FALQ_INJ_ADDRESS,
    subaccountId: walletAccountAddress + "0".repeat(23) + 0,
  });

const signAndBroadCastTransaction = async ({
  msgs,
  accountNumber,
  sequence,
  timeoutHeight,
  pubKeyBase64,
  walletAccountAddress,
  organizationId,
}: {
  msgs: Msgs[];
  accountNumber: number;
  sequence: number;
  timeoutHeight: BigNumber;
  pubKeyBase64: string | undefined;
  walletAccountAddress: string;
  organizationId: string;
}) => {
  const eip712Hash = hashEip712Data(
    msgs,
    accountNumber,
    sequence,
    timeoutHeight,
  );

  const signature = await signEIPHashWithTurnkey(
    eip712Hash,
    walletAccountAddress,
    organizationId,
  );

  if (!pubKeyBase64)
    pubKeyBase64 = await recoverPubKeyBase64(eip712Hash, signature);

  console.log(`DERIVED PUBKEY: ${pubKeyBase64} `);

  const txResponse = await createAndBroadcastTransaction({
    messages: msgs,
    signature,
    accountNumber,
    sequence,
    pubKey: pubKeyBase64,
    timeoutHeight,
  });

  return txResponse;
};

const fetchWalletPositions = async ({
  marketIds,
  walletAccountAddress,
  direction,
}: {
  marketIds: string[];
  walletAccountAddress: string;
  direction?: TradeDirection;
  // }): Promise<StoredPositions[]> => {
}): Promise<WalletPositions[]> => {
  const { positions } = await indexerGrpcDerivativesApi.fetchPositionsV2({
    marketIds,
    subaccountId: walletAccountAddress + "0".repeat(24),
    direction,
  });
  return positions;
};

const fetchWalletOrders = async ({
  walletAccountAddress,
  orderHash,
  orderSide,
  marketIds,
}: {
  walletAccountAddress: string;
  marketIds: string[];
  orderHash?: string;
  orderSide?: OrderSide;
}) => {
  const { orders } = await indexerGrpcDerivativesApi.fetchOrders({
    subaccountId: walletAccountAddress + "0".repeat(24),
    orderSide,
    marketIds,
  });

  return orders.filter(
    (order) =>
      !hasOrdersClosed(order) && (!orderHash || order.orderHash === orderHash),
  );
};

const validateMarketPosition = async ({
  marketId,
  walletAccountAddress,
  walletAccountAddressInj,
  quantity,
  side,
}: {
  marketId: string;
  walletAccountAddress: string;
  walletAccountAddressInj: string;
  quantity: number;
  side: string;
}) => {
  const existingTrades = walletTradesMap.get(walletAccountAddressInj);

  let activePosition: WalletPositions | undefined;

  if (!existingTrades || !existingTrades.positions.activePositions)
    [activePosition] = await fetchWalletPositions({
      marketIds: [marketId],
      walletAccountAddress,
      direction: side === "BUY" ? TradeDirection.Long : TradeDirection.Short,
    });
  else activePosition = existingTrades.positions.activePositions?.get(marketId);

  if (!activePosition)
    throw new Error(
      `No position opened for market ${marketId} by ${walletAccountAddressInj}`,
    );

  const positionQuantity = Number(activePosition.quantity);
  if (quantity > positionQuantity)
    throw new Error(
      `Quantity (${quantity}) can only be upto quantity of placed position (${positionQuantity})`,
    );
};

const createCancelLimitOrderMsg = ({
  walletAccountAddress,
  walletAccountAddressInj,
  marketId,
  orderHash,
}: {
  walletAccountAddress: string;
  walletAccountAddressInj: string;
  marketId: string;
  orderHash: string;
}) => {
  return MsgCancelDerivativeOrder.fromJSON({
    injectiveAddress: walletAccountAddressInj,
    marketId,
    subaccountId: walletAccountAddress + "0".repeat(23) + 0,
    orderHash,
  });
};

const verifyOpenLimitOrder = async ({
  orderHash,
  marketId,
  side,
  walletAccountAddress,
  walletAccountAddressInj,
}: {
  orderHash: string;
  marketId: string;
  side: string;
  walletAccountAddress: string;
  walletAccountAddressInj: string;
}) => {
  const existingTrades = walletTradesMap.get(walletAccountAddressInj);

  let activeOrder: WalletOrders | undefined;
  if (!existingTrades || !existingTrades.orders.activeOrders)
    [activeOrder] = await fetchWalletOrders({
      marketIds: [marketId],
      walletAccountAddress,
      orderHash,
      orderSide: side === "BUY" ? OrderSide.Buy : OrderSide.Sell,
    });
  else activeOrder = existingTrades.orders.activeOrders?.get(orderHash);

  if (!activeOrder)
    throw new Error(
      `No order found for market ${marketId} with orderHash ${orderHash} for side ${side} for wallet ${walletAccountAddressInj}`,
    );
};

const validateOrderHash = (orderHash: string | undefined) => {
  if (
    !orderHash ||
    typeof orderHash != "string" ||
    orderHash.length != 66 ||
    orderHash[0] != "0" ||
    orderHash[1] != "x"
  )
    throw new Error("Invalid orderHash");
  const hex = orderHash.slice(2);
  const hexRegex = /^[0-9A-Fa-f]+$/;
  if (!hexRegex.test(hex)) throw new Error("Invalid orderHash");
};

const countDecimalPlaces = (num: number | BigNumber) => {
  const numStr = num.toString();
  const decimalIndex = numStr.indexOf(".");
  return decimalIndex === -1 ? 0 : numStr.length - decimalIndex - 1;
};

export {
  validateFundsRequestPayload,
  getCurrentFalqFee,
  fetchBalance,
  getTokensBalanceOfWallet,
  createEip712SendMessage,
  validateMarketRequestPayload,
  validateSlippage,
  calculateMaxMarketLeverage,
  fetchCurrentMarketInfo,
  validateQuantityAndNotional,
  validateQuantityAndMargin,
  createEip712DerivativeMarketMessage,
  createEip712DerivativeLimitMessage,
  signAndBroadCastTransaction,
  calculateWorstPrice,
  verifyOpenLimitOrder,
  validateMarketPosition,
  validateOrderHash,
  createCancelLimitOrderMsg,
  fetchWalletPositions,
  fetchWalletOrders,
};
