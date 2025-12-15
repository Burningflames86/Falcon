import { Orders, BestUpdatedOrders, OrderBook } from "../types/orderbook.types";
import { MAX_ORDER_LIMIT } from "../config/orderbook.config";

import { indexerGrpcDerivativesApi } from "../config/indexerStream.config";
import { markets } from "../config/markets.config";

const modifyBestOrders = (
  prevOrders: Orders[],
  newOrders: Orders[],
  step: number,
  isBuyOrder: boolean,
) => {
  newOrders.sort((a, b) =>
    isBuyOrder
      ? Number(b.price) - Number(a.price)
      : Number(a.price) - Number(b.price),
  );
  const aggregatedOrders = aggregateOrdersbyStep(
    newOrders,
    step,
    isBuyOrder,
  ).slice(0, MAX_ORDER_LIMIT);
  prevOrders.length = 0;
  prevOrders.push(...aggregatedOrders);
};

const getBestUpdatedOrders = (
  prevOrders: Orders[],
  newOrders: Orders[],
  step: number,
  isBuyOrder: boolean,
): BestUpdatedOrders => {
  const aggregatedOrders: Orders[] = aggregateOrdersbyStep(
    newOrders,
    step,
    isBuyOrder,
  );
  const prevOrderMaps: { [price: string]: Orders } = {};
  prevOrders.map((orders) => (prevOrderMaps[orders.price] = orders));

  aggregatedOrders.forEach((orders) => {
    const prevOrder = prevOrderMaps[orders.price];
    const qty = Number(orders.quantity);
    if (prevOrder) {
      if (qty > 0)
        prevOrder.quantity = String(Number(prevOrder.quantity) + qty);
      else delete prevOrderMaps[orders.price];
    } else {
      if (qty > 0) prevOrderMaps[orders.price] = orders;
    }
  });

  const newBestUpdatedOrders: Orders[] = [];
  modifyBestOrders(
    newBestUpdatedOrders,
    Object.values(prevOrderMaps),
    step,
    isBuyOrder,
  );

  const changeInOrders =
    JSON.stringify(newBestUpdatedOrders) != JSON.stringify(prevOrders);

  return { changeInOrders, newBestUpdatedOrders };
};

const aggregateOrdersbyStep = (
  orders: Orders[],
  step: number,
  isBuyOrder: boolean,
): Orders[] => {
  const bucketMap = new Map<number, number>();

  for (const { price, quantity } of orders) {
    const priceNum = Number(price);
    const qtyNum = Number(quantity);

    const bucket = isBuyOrder
      ? Math.floor(priceNum / step) * step
      : Math.ceil(priceNum / step) * step;

    bucketMap.set(bucket, (bucketMap.get(bucket) || 0) + qtyNum);
  }

  return Array.from(bucketMap.entries()).map(([bucket, totalQty]) => ({
    price: bucket.toString(),
    quantity: totalQty.toString(),
  }));
};

const fetchOrderBookOfNewMarket = async (
  marketId: string,
  orderBooks: OrderBook,
  step: number,
): Promise<{ buys: Orders[]; sells: Orders[] }> => {
  const newOrders = await indexerGrpcDerivativesApi.fetchOrderbookV2(marketId);

  if (!orderBooks[marketId])
    orderBooks[marketId] = {
      sequence: newOrders.sequence,
      timestamp: Date.now(),
    };
  orderBooks[marketId][step] = { buys: [], sells: [] };

  modifyBestOrders(orderBooks[marketId][step].buys, newOrders.buys, step, true);
  modifyBestOrders(
    orderBooks[marketId][step].sells,
    newOrders.sells,
    step,
    false,
  );
  return {
    buys: orderBooks[marketId][step].buys,
    sells: orderBooks[marketId][step].sells,
  };
};

const calculateMinPriceTickSize = (marketId: string) => {
  const oracleScaleFactor = Math.pow(10, markets[marketId].oracleScaleFactor);
  return markets[marketId].minPriceTickSize * oracleScaleFactor;
};

export {
  modifyBestOrders,
  getBestUpdatedOrders,
  fetchOrderBookOfNewMarket,
  calculateMinPriceTickSize,
};
