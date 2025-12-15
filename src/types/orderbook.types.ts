interface Orders {
  price: string;
  quantity: string;
}

interface MarketOrders {
  [step: number]: {
    buys: Orders[];
    sells: Orders[];
  };
  sequence: number;
  timestamp: number;
}

interface OrderBook {
  [marketId: string]: MarketOrders;
}

interface BestUpdatedOrders {
  changeInOrders: boolean;
  newBestUpdatedOrders: Orders[];
}

interface sentOrderBook {
  marketId: string;
  buys: Orders[];
  sells: Orders[];
}

export { Orders, OrderBook, MarketOrders, BestUpdatedOrders, sentOrderBook };
