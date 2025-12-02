import { ChainRestTendermintApi } from "@injectivelabs/sdk-ts";
import { ChainGrpcAuthApi } from "@injectivelabs/sdk-ts";

import { BigNumber } from "@injectivelabs/utils";

const restEndpoint = "https://k8s.bm.mainnet.chain.grpc-web.injective.network/";

const chainGrpcAuthApi = new ChainGrpcAuthApi(restEndpoint);
const chainRestTendermintApi = new ChainRestTendermintApi(restEndpoint);

const FALQ_INJ_ADDRESS = "inj1f5pn9cgln7d04dd6w2k2kjl5elqqj0a6sg8zm4";
// const FALQ_TRANSACTION_FEE_UUSD = BigNumber(150000);
const FALQ_TRANSACTION_FEE_UUSD = BigNumber(1e1);
// const MAX_FALQ_FEE_WEI = BigNumber(1e1);
const INJ_MARKET_ID =
  "0x9b9980167ecc3645ff1a5517886652d94a0825e54a77d2057cbbe3ebee015963";

export {
  restEndpoint,
  chainGrpcAuthApi,
  chainRestTendermintApi,
  FALQ_INJ_ADDRESS,
  FALQ_TRANSACTION_FEE_UUSD,
  MAX_FALQ_FEE_WEI,
  INJ_MARKET_ID,
};
