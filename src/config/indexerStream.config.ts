import {
  IndexerGrpcDerivativesStream,
  IndexerGrpcDerivativesApi,
  IndexerGrpcOracleStream,
} from "@injectivelabs/sdk-ts";
import { getNetworkEndpoints, Network } from "@injectivelabs/networks";
import { IndexerGrpcAccountPortfolioApi } from "@injectivelabs/sdk-ts";
import { IndexerGrpcAccountPortfolioStream } from "@injectivelabs/sdk-ts";
IndexerGrpcOracleStream;

const mainnetEndpoints = getNetworkEndpoints(Network.Mainnet);
const mainnetSentryEndpoints = getNetworkEndpoints(Network.MainnetSentry);

export const indexerGrpcDerivativesApi = new IndexerGrpcDerivativesApi(
  mainnetEndpoints.indexer,
);
export const indexerGrpcAccountPortfolioApi =
  new IndexerGrpcAccountPortfolioApi(mainnetSentryEndpoints.indexer);

export const indexergrpcDerivativesStream = new IndexerGrpcDerivativesStream(
  mainnetEndpoints.indexer,
);
export const indexerGrpcOracleStream = new IndexerGrpcOracleStream(
  mainnetSentryEndpoints.indexer,
);
export const indexerGrpcAccountPortfolioStream =
  new IndexerGrpcAccountPortfolioStream(mainnetSentryEndpoints.indexer);
