import { IndexerAccountPortfolioStreamTransformer } from "@injectivelabs/sdk-ts";
import { DENOMS } from "../types/transactions.types";

import { BigNumber } from "@injectivelabs/utils";
import { addBalanceToPortfolioMap } from "../utils/portfolio.utils";
import io from "..";

export const getLatestBalances = (
  token: ReturnType<
    typeof IndexerAccountPortfolioStreamTransformer.accountPortfolioStreamCallback
  >,
  walletAccountAddress: string,
) => {
  if (Object.values(DENOMS).includes(token.denom)) {
    addBalanceToPortfolioMap(
      token.denom,
      BigNumber(token.amount),
      walletAccountAddress,
    );
    io.to(walletAccountAddress).emit("portfolio", {
      [token.denom]: BigNumber(token.amount),
    });
  }
};
