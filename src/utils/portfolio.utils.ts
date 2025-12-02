import { walletsPortfolio } from "../config/portfolio.config";
import { BigNumber } from "@injectivelabs/utils";

export const addBalanceToPortfolioMap = (
  tokenDenom: string,
  tokenAmount: BigNumber,
  walletAccountAddress: string,
) => {
  const existingPortfolio = walletsPortfolio.get(walletAccountAddress);
  if (!existingPortfolio)
    walletsPortfolio.set(
      walletAccountAddress,
      new Map().set(tokenDenom, BigNumber(tokenAmount)),
    );
  else existingPortfolio.set(tokenDenom, BigNumber(tokenAmount));
};
