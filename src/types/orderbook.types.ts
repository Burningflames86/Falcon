interface Orders {
  price: string;
  quantity: string;
  timestamp: number;
}

interface OrderBook {
  [marketId: string]: {
    buys: Orders[];
    sells: Orders[];
    sequence: number;
  };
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

export { Orders, OrderBook, BestUpdatedOrders, sentOrderBook };
