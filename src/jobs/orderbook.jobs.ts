import { topOrderBooks } from "../config/orderbook.config";
import { initializeOrderBooks } from "../services/orderbook.service";

let indexerRestartInterval: NodeJS.Timeout | null;

export const monitorTopOrderbooks = () => {
  if (indexerRestartInterval) indexerRestartInterval.close();
  indexerRestartInterval = setInterval(
    () => {
      for (const marketId of Object.keys(topOrderBooks)) {
        if (Date.now() - topOrderBooks[marketId].timestamp > 5 * 60 * 1000) {
          initializeOrderBooks();
          indexerRestartInterval?.close();
          indexerRestartInterval = null;
          break;
        }
      }
    },
    3 * 60 * 1000,
  );
};
