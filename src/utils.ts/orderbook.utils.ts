import { Orders, BestUpdatedOrders, OrderBook } from "../types/orderbook.types";
import { MAX_ORDER_LIMIT } from "../config/orderbook.config";

import { indexerGrpcDerivativesApi } from "../config/indexerStream.config";

interface OrderMaps {
  [price: string]: Orders;
}

const modifyBestOrders = (
  prevOrders: Orders[],
  newOrders: Orders[],
  isBuyOrder: boolean
) => {
  prevOrders.length = 0;
  prevOrders.push(
    ...newOrders
      .sort((a, b) =>
        isBuyOrder
          ? Number(b.price) - Number(a.price)
          : Number(a.price) - Number(b.price)
      )
      .slice(0, MAX_ORDER_LIMIT)
  );
};

const getBestUpdatedOrders = (
  prevOrders: Orders[],
  newOrders: Orders[],
  isBuyOrder: boolean
): BestUpdatedOrders => {
  const prevOrdersMap: OrderMaps = {};
  prevOrders.map((order) => (prevOrdersMap[order.price] = order));

  newOrders.map((order) => {
    const price = order.price;
    const quantity = order.quantity;
    if (order.price in prevOrdersMap) prevOrdersMap[price].quantity = quantity;
    else if (order.price !== "0") prevOrdersMap[price] = order;
  });

  const newBestUpdatedOrders: Orders[] = [];
  modifyBestOrders(
    newBestUpdatedOrders,
    Object.values(prevOrdersMap),
    isBuyOrder
  );

  const changeInOrders =
    JSON.stringify(prevOrders) != JSON.stringify(newBestUpdatedOrders);

  return { changeInOrders, newBestUpdatedOrders };
};

const fetchOrderBookOfNewMarket = async (
  marketId: string,
  orderBooks: OrderBook
) => {
  const new_orders = await indexerGrpcDerivativesApi.fetchOrderbookV2(marketId);
  orderBooks[marketId] = { buys: [], sells: [], sequence: new_orders.sequence };
  modifyBestOrders(orderBooks[marketId].buys, new_orders.buys, true);
  modifyBestOrders(orderBooks[marketId].sells, new_orders.sells, false);
};

export { modifyBestOrders, getBestUpdatedOrders, fetchOrderBookOfNewMarket };
