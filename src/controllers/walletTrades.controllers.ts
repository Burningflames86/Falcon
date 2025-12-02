import { IndexerDerivativeStreamTransformer } from "@injectivelabs/sdk-ts";
import { markets } from "../config/markets.config";
import { walletTradesMap } from "../config/walletTrades.config";
import io from "..";

import { Subscription } from "rxjs";
import { StreamStatusResponse } from "@injectivelabs/sdk-ts";
import { PortfolioStreamingReconnection } from "../types/portfolio.types";
import {
  attachOrderIndexer,
  attachPositionIndexer,
} from "../services/walletTrades.service";
import { WalletOrders, WalletPositions } from "../types/walletTrades.types";
import { hasOrdersClosed } from "../utils/walletTrades.utils";

export const getLatestWalletPositions = (
  positions: ReturnType<
    typeof IndexerDerivativeStreamTransformer.positionV2StreamCallback
  >,
  walletAccountAddressInj: string,
) => {
  if (!positions.position || !(positions.position?.marketId in markets)) return;

  const existingTrades = walletTradesMap.get(walletAccountAddressInj);
  if (!existingTrades) return;

  const {
    quantity,
    marketId,
    direction,
    entryPrice,
    liquidationPrice,
    margin,
  }: WalletPositions = positions.position;

  const sanitizedPosition: WalletPositions = {
    quantity,
    marketId,
    direction,
    entryPrice,
    liquidationPrice,
    margin,
  };

  const hasPositionClosed = quantity === "0";

  if (!hasPositionClosed)
    existingTrades.positions.activePositions
      ? existingTrades.positions.activePositions.set(
          marketId,
          sanitizedPosition,
        )
      : (existingTrades.positions.activePositions = new Map().set(
          marketId,
          sanitizedPosition,
        ));
  else existingTrades.positions.activePositions?.delete(marketId);

  // io.to(walletAccountAddressInj).emit("latest_position", {
  //   [marketId]: sanitizedPosition,
  // });
  // deprecated but just in case
  // io.to(walletAccountAddressInj).emit("latest_position", {
  //   [marketId]: sanitizedPosition,
  // });

  io.to(walletAccountAddressInj).emit("latest_position", sanitizedPosition);
  console.log("LATEST POSITIONS IN MAP");
  console.log(existingTrades.positions.activePositions);
  console.log("LATEST RECIEVED POSITION");
  console.log(sanitizedPosition);
};

export const getLatestWalletOrders = (
  orders: ReturnType<
    typeof IndexerDerivativeStreamTransformer.ordersStreamCallback
  >,
  walletAccountAddressInj: string,
) => {
  if (!orders.order || !(orders.order?.marketId in markets)) return;

  let existingTrades = walletTradesMap.get(walletAccountAddressInj);
  if (!existingTrades) return;

  const {
    orderHash,
    margin,
    marketId,
    orderSide,
    price,
    quantity,
    state,
    triggerPrice,
    unfilledQuantity,
  }: WalletOrders = orders.order;

  const sanitizedOrders = {
    orderHash,
    margin,
    marketId,
    orderSide,
    price,
    quantity,
    state,
    triggerPrice,
    unfilledQuantity,
  };

  if (!hasOrdersClosed(sanitizedOrders))
    existingTrades.orders.activeOrders
      ? existingTrades.orders.activeOrders.set(orderHash, sanitizedOrders)
      : (existingTrades.orders.activeOrders = new Map().set(
          orderHash,
          sanitizedOrders,
        ));
  else existingTrades.orders.activeOrders?.delete(orderHash);

  // deprecated but just in case
  // io.to(walletAccountAddressInj).emit("latest_order", {
  //   [orderHash]: sanitizedOrders,
  // });
  io.to(walletAccountAddressInj).emit("latest_order", sanitizedOrders);
  console.log("LATEST ORDERS IN MAP");
  console.log(existingTrades.orders.activeOrders);
  console.log("LATEST RECIEVED ORDERS");
  console.log(sanitizedOrders);
};

export const walletTradesErrorHandler = ({
  subscription,
  status: { details },
  walletAccountAddressInj,
  isPositionsStream,
}: {
  subscription?: {
    stream: Subscription;
    reconnection: PortfolioStreamingReconnection;
  };
  status: StreamStatusResponse;
  walletAccountAddressInj: string;
  isPositionsStream: boolean;
}) => {
  if (!subscription) return;
  subscription.reconnection.reconnectionAttempts++;

  const {
    reconnectionAttempts,
    maxReconnectionAttempts,
    reconnectionWatitingTime,
  } = subscription.reconnection;
  if (reconnectionAttempts >= maxReconnectionAttempts) {
    console.log(
      `Max Reconnection Attemps Limit Reached For ${isPositionsStream ? "Positions" : "Orders"} Streaming for wallet ${walletAccountAddressInj} \n details: ${details}`,
    );
    return;
  }
  subscription.stream.unsubscribe();

  subscription.reconnection.reconnectionTimeOutSubscription = isPositionsStream
    ? setTimeout(
        () => attachPositionIndexer(walletAccountAddressInj),
        reconnectionWatitingTime * reconnectionAttempts * 250,
      )
    : setTimeout(
        () => attachOrderIndexer(walletAccountAddressInj),
        reconnectionWatitingTime * reconnectionAttempts * 250,
      );
};
