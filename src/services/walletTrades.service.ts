import { getEthereumAddress } from "@injectivelabs/sdk-ts";
import { indexergrpcDerivativesStream } from "../config/indexerStream.config";
import {
  getLatestWalletPositions,
  getLatestWalletOrders,
  walletTradesErrorHandler,
} from "../controllers/walletTrades.controllers";
import { walletTradesMap } from "../config/walletTrades.config";
import { defaulPortfolioStreamingReconnection } from "../config/portfolio.config";
import { addressToSids } from "../config/websocket.config";

import { Subscription } from "rxjs";
import { PortfolioStreamingReconnection } from "../types/portfolio.types";

export const attachPositionIndexer = (walletAccountAddressInj: string) =>
  indexergrpcDerivativesStream.streamDerivativePositionsV2.call(
    indexergrpcDerivativesStream,
    {
      subaccountId:
        getEthereumAddress(walletAccountAddressInj) + "0".repeat(24),
      address: walletAccountAddressInj,
      callback: (positions) =>
        getLatestWalletPositions(positions, walletAccountAddressInj),
      onStatusCallback: (status) =>
        walletTradesErrorHandler({
          subscription: walletTradesMap.get(walletAccountAddressInj)?.positions
            .subscriptions,
          walletAccountAddressInj,
          status,
          isPositionsStream: true,
        }),
      onEndCallback: (status: any) =>
        console.log(
          `POSITION STREAMING STOPPED FOR ${walletAccountAddressInj} STATUS ${status}`,
        ),
    },
  );

export const attachOrderIndexer = (walletAccountAddressInj: string) =>
  indexergrpcDerivativesStream.streamDerivativeOrders.call(
    indexergrpcDerivativesStream,
    {
      subaccountId:
        getEthereumAddress(walletAccountAddressInj) + "0".repeat(24),
      address: walletAccountAddressInj,
      callback: (orders) =>
        getLatestWalletOrders(orders, walletAccountAddressInj),
      onStatusCallback: (status) =>
        walletTradesErrorHandler({
          subscription: walletTradesMap.get(walletAccountAddressInj)?.orders
            .subscriptions,
          walletAccountAddressInj,
          status,
          isPositionsStream: false,
        }),
      onEndCallback: (status) =>
        console.log(
          `ORDER STREAMING STOPPED FOR ${walletAccountAddressInj} ${status}`,
        ),
    },
  );

export const addNewWalletsTradesStream = (walletAccountAddressInj: string) => {
  const existingStream = walletTradesMap.get(walletAccountAddressInj);

  if (
    existingStream &&
    existingStream.positions.subscriptions.stream &&
    existingStream.orders.subscriptions.stream
  ) {
    if (existingStream.subscriptionClosingTimeOut) {
      existingStream.subscriptionClosingTimeOut.close();
      existingStream.subscriptionClosingTimeOut = undefined;
    }
    return;
  }

  const defaultReconnection = { ...defaulPortfolioStreamingReconnection };

  let positionStreamFn: Subscription;
  let positionReconnection: PortfolioStreamingReconnection;
  let orderStreamFn: Subscription;
  let orderReconnection: PortfolioStreamingReconnection;

  if (
    !existingStream ||
    (existingStream &&
      !existingStream.positions.subscriptions.stream &&
      !existingStream.orders.subscriptions.stream)
  ) {
    positionStreamFn = attachPositionIndexer(walletAccountAddressInj);
    orderStreamFn = attachOrderIndexer(walletAccountAddressInj);
    positionReconnection = orderReconnection = defaultReconnection;
  } else if (
    !existingStream.positions.subscriptions.stream &&
    existingStream.orders.subscriptions.stream
  ) {
    positionStreamFn = attachPositionIndexer(walletAccountAddressInj);
    positionReconnection = defaultReconnection;
    orderStreamFn = existingStream.orders.subscriptions.stream;
    orderReconnection = existingStream.orders.subscriptions.reconnection;
  } else {
    orderStreamFn = attachOrderIndexer(walletAccountAddressInj);
    orderReconnection = defaultReconnection;
    positionStreamFn = existingStream.positions.subscriptions.stream;
    positionReconnection = existingStream.positions.subscriptions.reconnection;
  }

  walletTradesMap.set(walletAccountAddressInj, {
    orders: {
      subscriptions: { reconnection: orderReconnection, stream: orderStreamFn },
    },
    positions: {
      subscriptions: {
        reconnection: positionReconnection,
        stream: positionStreamFn,
      },
    },
  });
};

export const stopWalletsTradesStream = (walletAccountAddressInj: string) => {
  const stream = walletTradesMap.get(walletAccountAddressInj);
  if (!stream) return;

  const connectedSids = addressToSids.get(walletAccountAddressInj);
  if (!connectedSids || connectedSids.size <= 0)
    stream.subscriptionClosingTimeOut = setTimeout(() => {
      const { orders, positions } = stream;

      orders.subscriptions.reconnection.reconnectionTimeOutSubscription?.close();
      orders.subscriptions.stream.unsubscribe();

      positions.subscriptions.reconnection.reconnectionTimeOutSubscription?.close();
      positions.subscriptions.stream.unsubscribe();

      walletTradesMap.delete(walletAccountAddressInj);
    }, 10 * 1000);
};
