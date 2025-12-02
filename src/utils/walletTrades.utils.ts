import { walletTradesMap } from "../config/walletTrades.config";
import { WalletOrders, WalletPositions } from "../types/walletTrades.types";

export const addBulkTradesToMap = ({
  positions,
  orders,
  walletAccountAddressInj,
}: {
  positions: WalletPositions[];
  orders: WalletOrders[];
  walletAccountAddressInj: string;
}) => {
  const walletTrades = walletTradesMap.get(walletAccountAddressInj);
  if (
    !walletTrades ||
    (walletTrades.positions.activePositions && walletTrades.orders.activeOrders)
  )
    return;

  if (!walletTrades.positions.activePositions) {
    const positionsMap = new Map();
    walletTrades.positions.activePositions = positionsMap;
    positions.forEach((position) => {
      const {
        direction,
        entryPrice,
        liquidationPrice,
        margin,
        marketId,
        quantity,
      }: WalletPositions = position;
      positionsMap.set(position.marketId, {
        direction,
        entryPrice,
        liquidationPrice,
        margin,
        marketId,
        quantity,
      });
    });
  }

  if (!walletTrades.orders.activeOrders) {
    const ordersMap = new Map();
    walletTrades.orders.activeOrders = ordersMap;
    orders.forEach((order) => {
      const {
        margin,
        marketId,
        quantity,
        orderHash,
        orderSide,
        price,
        state,
        triggerPrice,
        unfilledQuantity,
      }: WalletOrders = order;

      ordersMap.set(orderHash, {
        margin,
        marketId,
        quantity,
        orderHash,
        orderSide,
        price,
        state,
        triggerPrice,
        unfilledQuantity,
      });
    });
  }
};

export const hasOrdersClosed = (order: WalletOrders) =>
  order.state === "filled" ||
  order.state === "canceled" ||
  order.state === "unfilled" ||
  order.state === "triggered";
