import {
  IndexerGrpcDerivativesStream,
  IndexerGrpcDerivativesApi,
} from "@injectivelabs/sdk-ts";
import { getNetworkEndpoints, Network } from "@injectivelabs/networks";

const endpoints = getNetworkEndpoints(Network.Mainnet);
const indexergrpcDerivativesStream = new IndexerGrpcDerivativesStream(
  endpoints.indexer
);
const indexerGrpcDerivativesApi = new IndexerGrpcDerivativesApi(
  endpoints.indexer
);

export { indexergrpcDerivativesStream, indexerGrpcDerivativesApi };
