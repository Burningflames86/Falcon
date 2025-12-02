// import { IndexerGrpcDerivativesStream } from "@injectivelabs/sdk-ts";
// import { getNetworkEndpoints, Network } from "@injectivelabs/networks";
// import { getEthereumAddress } from "@injectivelabs/sdk-ts";
import { getStdFee, BigNumber } from "@injectivelabs/utils";

// const endpoints = getNetworkEndpoints(Network.MainnetSentry);
// const indexerGrpcDerivativesStream = new IndexerGrpcDerivativesStream(
//   endpoints.indexer,
// );

// const subaccountId =
//   getEthereumAddress("inj18s2u5ned58cakq8npps645szwnknzhgfh5tcpn") +
//   "0".repeat(24); /* optional param */

// const streamFn = indexerGrpcDerivativesStream.streamDerivativeOrders.bind(
//   indexerGrpcDerivativesStream,
// );

// const callback = (orders: any) => {
//   console.log(orders);
// };

// const streamFnArgs = {
//   subaccountId,
//   callback,
// };

// streamFn(streamFnArgs);

const stdFee = getStdFee();
console.log(stdFee);
