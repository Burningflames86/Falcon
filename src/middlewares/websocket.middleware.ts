import { Socket } from "socket.io";
import { addressToSids, sidToAddress } from "../config/websocket.config";
import { parse } from "cookie";
import { validateToken } from "../utils/token.utils";
import { TokenType } from "../types/tokens.types";
import { addNewPortfolioStream } from "../services/portfolio.service";
import { walletsPortfolio } from "../config/portfolio.config";
import { DENOMS } from "../types/transactions.types";
import {
  fetchBalance,
  fetchWalletOrders,
  fetchWalletPositions,
} from "../utils/transactions.utils";
import { addBalanceToPortfolioMap } from "../utils/portfolio.utils";
import io from "..";
import { getInjectiveAddress } from "@injectivelabs/sdk-ts";
import { SocketClientEvents } from "../types/websocket.types";
import { rateLimiter } from "../utils/limiter.utils";
import { addNewWalletsTradesStream } from "../services/walletTrades.service";
import { walletTradesMap } from "../config/walletTrades.config";
import { remainingMarketIds, topMarketIds } from "../config/markets.config";
import { getEthereumAddress } from "@injectivelabs/sdk-ts";
import { addBulkTradesToMap } from "../utils/walletTrades.utils";
import { WalletOrders, WalletPositions } from "../types/walletTrades.types";

export const authenticateSocketClient = (
  socket: Socket,
  next: (err?: any) => void,
) => {
  try {
    const { sessionToken } = parse(socket.request.headers.cookie!);
    const { walletAccountAddress } = validateToken(
      sessionToken!,
      TokenType.session,
    );
    return walletAccountAddress;
  } catch (err: any) {
    console.log(err.message);
    if (err?.message?.endsWith("invalid signature"))
      return next(Error("invalid session token"));
    return next(Error("session token not found"));
  }
};

export const registerWalletConnection = (
  socket: Socket,
  next: (err?: any) => void,
) => {
  const walletAccountAddress = authenticateSocketClient(socket, next);
  if (!walletAccountAddress) return;
  const walletAccountAddressInj = getInjectiveAddress(walletAccountAddress);
  const sid = socket.id;
  const existingSids = addressToSids.get(walletAccountAddressInj);
  if (!existingSids) addressToSids.set(walletAccountAddressInj, new Set([sid]));
  else existingSids.add(sid);
  sidToAddress.set(sid, walletAccountAddressInj);
  addNewPortfolioStream(walletAccountAddressInj);
  addNewWalletsTradesStream(walletAccountAddressInj);
  socket.join(walletAccountAddressInj);
  console.log(
    `NEW CONNECTION \n\tADDY: ${walletAccountAddressInj}\n\tIP: ${socket.handshake.address}\n\tSIDS OF THIS USER: ${addressToSids.get(walletAccountAddressInj)?.size ?? 0}`,
  );
  next();
};

export const getNewUsersPortfolio = async (socket: Socket) => {
  const sid = socket.id;
  const walletAccountAddressInj = sidToAddress.get(sid);
  if (!walletAccountAddressInj) return;

  const userPortfolio = walletsPortfolio.get(walletAccountAddressInj);
  const usdtDenom = DENOMS["usdt"];

  const walletTrades = walletTradesMap.get(walletAccountAddressInj);
  let activePositions: WalletPositions[];
  let activeOrders: WalletOrders[];

  const marketIds = [...topMarketIds, ...remainingMarketIds];

  const walletAccountAddress = getEthereumAddress(walletAccountAddressInj);

  if (
    !userPortfolio ||
    !userPortfolio.get("inj") ||
    !userPortfolio.get(usdtDenom)
  ) {
    const { injBalance, tokenBalance } = await fetchBalance(
      walletAccountAddressInj,
      usdtDenom,
    );
    addBalanceToPortfolioMap("inj", injBalance, walletAccountAddressInj);
    addBalanceToPortfolioMap(usdtDenom, tokenBalance, walletAccountAddressInj);
  }

  if (
    !walletTrades ||
    (walletTrades &&
      !walletTrades.orders.activeOrders &&
      !walletTrades.positions.activePositions)
  ) {
    activePositions = await fetchWalletPositions({
      marketIds,
      walletAccountAddress,
    });
    activeOrders = await fetchWalletOrders({
      walletAccountAddress,
      marketIds,
    });
  } else if (
    !walletTrades.positions.activePositions &&
    walletTrades.orders.activeOrders
  ) {
    activePositions = await fetchWalletPositions({
      marketIds,
      walletAccountAddress: getEthereumAddress(walletAccountAddressInj),
    });
    activeOrders = Array.from(walletTrades.orders.activeOrders.values());
  } else if (
    walletTrades.positions.activePositions &&
    !walletTrades.orders.activeOrders
  ) {
    activeOrders = await fetchWalletOrders({ walletAccountAddress, marketIds });
    activePositions = Array.from(
      walletTrades.positions.activePositions.values(),
    );
  } else {
    activeOrders = walletTrades.orders.activeOrders
      ? Array.from(walletTrades.orders.activeOrders.values())
      : [];
    activePositions = walletTrades.positions.activePositions
      ? Array.from(walletTrades.positions.activePositions.values())
      : [];
  }

  io.to(sid).emit("portfolio", {
    inj: walletsPortfolio.get(walletAccountAddressInj)!.get("inj"),
  });
  io.to(sid).emit("portfolio", {
    [usdtDenom]: walletsPortfolio.get(walletAccountAddressInj)!.get(usdtDenom),
  });
  io.to(sid).emit("wallet_trades", { activePositions, activeOrders });

  console.log(`PORTFOLIO OF ADDY ${walletAccountAddressInj}`);
  console.log(`\tBALANCE`);
  console.log(
    `\t\tINJ: ${walletsPortfolio.get(walletAccountAddressInj)!.get("inj")}\n\t\tUSDT: ${walletsPortfolio.get(walletAccountAddressInj)!.get(usdtDenom)}`,
  );
  console.log(
    `\tTRADES\n\t\tORDERS:${JSON.stringify(activeOrders)}\n\t\tPOSITIONS:${JSON.stringify(activePositions)}`,
  );

  addBulkTradesToMap({
    walletAccountAddressInj,
    orders: activeOrders,
    positions: activePositions,
  });
};

export const websocketConnectionRateLimiter = async (
  socket: Socket,
  next: (err?: any) => void,
) => {
  console.log(`WEBSOCKET HOST: ${socket.handshake.headers.host}`);
  const userIp = socket.handshake.address;
  const event = "websocket_connection";
  const { retryAfterSeconds, success } = rateLimiter(event, userIp, 1, 1, 5);
  if (!success) {
    const err: any = new Error(`Rate Limited for ${retryAfterSeconds} seconds`);
    err.data = {
      event,
      code: "RATE_LIMITED",
      retryAfterSeconds,
    };
    console.log(
      `RATE_LIMITED - IP: ${userIp} WEBSOCKET CONNECTION RATE LIMITED. RETRY AFTER ${retryAfterSeconds} seconds`,
    );
    return next(err);
  }
  next();
};
