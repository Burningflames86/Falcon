import { IndexerOracleStreamTransformer } from "@injectivelabs/sdk-ts";
import { MarkPrice } from "../config/markprice.config";

import { BigNumber } from "@injectivelabs/utils";

import io from "../index";

export const getMarkPriceOfMarkets = (
  market: ReturnType<
    typeof IndexerOracleStreamTransformer.pricesByMarketsCallback
  >,
) => {
  const { marketId, price, timestamp } = market;
  const existingMarket = MarkPrice.get(marketId);
  if (existingMarket && existingMarket.timeStamp == BigNumber(timestamp))
    return;
  const bigPrice = BigNumber(price);
  const bigTimeStamp = BigNumber(timestamp);
  MarkPrice.set(marketId, {
    price: bigPrice,
    timeStamp: bigTimeStamp,
  });
  io.emit("markprice", { marketId, price: bigPrice, timestamp: bigTimeStamp });
};
