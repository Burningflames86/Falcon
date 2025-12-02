import { indexerGrpcAccountPortfolioStream } from "../config/indexerStream.config";
import {
  defaulPortfolioStreamingReconnection,
  portfolioStreamingSubscriptions,
} from "../config/portfolio.config";
import { addressToSids } from "../config/websocket.config";
import { getLatestBalances } from "../controllers/portfolio.controllers";

const attachPortfolioIndexer = (walletAccountAddressInj: string) =>
  indexerGrpcAccountPortfolioStream.streamAccountPortfolio.call(
    indexerGrpcAccountPortfolioStream,
    {
      accountAddress: walletAccountAddressInj,
      callback: (token) => getLatestBalances(token, walletAccountAddressInj),

      onStatusCallback: () => {
        const runningStream = portfolioStreamingSubscriptions.get(
          walletAccountAddressInj,
        );
        if (!runningStream) return;

        runningStream.reconnection.reconnectionAttempts++;
        const {
          reconnectionAttempts,
          maxReconnectionAttempts,
          reconnectionWatitingTime,
        } = runningStream.reconnection;

        if (reconnectionAttempts >= maxReconnectionAttempts) {
          console.log(
            `Max Reconnection Attemps Limit Reached For Portfolio Streaming for wallet ${walletAccountAddressInj}`,
          );
          return;
        }
        runningStream.subscription.unsubscribe();
        runningStream.reconnection.reconnectionTimeOutSubscription = setTimeout(
          () => {
            runningStream.subscription = attachPortfolioIndexer(
              walletAccountAddressInj,
            );
          },
          reconnectionAttempts * reconnectionWatitingTime * 250,
        );
      },
      onEndCallback: (status: any) =>
        console.log(
          `PORTFOLIO STREAMING STOPPED FOR ${walletAccountAddressInj} ${status}`,
        ),
    },
  );

export const addNewPortfolioStream = (walletAccountAddress: string) => {
  const existingStream =
    portfolioStreamingSubscriptions.get(walletAccountAddress);

  if (existingStream) {
    if (
      existingStream.timeOutSubscription &&
      !existingStream.subscription.closed
    ) {
      existingStream.timeOutSubscription.close();
      existingStream.timeOutSubscription = undefined;
    }
    return;
  }

  const streamFn = attachPortfolioIndexer(walletAccountAddress);

  portfolioStreamingSubscriptions.set(walletAccountAddress, {
    subscription: streamFn,
    reconnection: { ...defaulPortfolioStreamingReconnection },
  });
};

export const stopWalletPortfolioStreaming = (walletAccountAddress: string) => {
  const stream = portfolioStreamingSubscriptions.get(walletAccountAddress);
  if (!stream) return;
  const connectedSids = addressToSids.get(walletAccountAddress);
  if (!connectedSids || connectedSids.size <= 0) {
    stream.timeOutSubscription = setTimeout(() => {
      stream.subscription.unsubscribe();
      if (stream.reconnection.reconnectionTimeOutSubscription) {
        stream.reconnection.reconnectionTimeOutSubscription.close();
        stream.reconnection.reconnectionTimeOutSubscription = undefined;
        stream.reconnection = { ...defaulPortfolioStreamingReconnection };
      }
      portfolioStreamingSubscriptions.delete(walletAccountAddress);
    }, 10 * 1000);
  }
};
