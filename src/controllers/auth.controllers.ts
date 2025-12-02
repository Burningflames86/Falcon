import { Request, Response } from "express";
import { Turnkey } from "@turnkey/sdk-server";
import { config } from "dotenv";

import { createJwtCookies, validateToken } from "../utils/token.utils";
import {
  areCredentialsValid,
  compressPublicKey,
  createDelegatedTransactionsPolicyPayload,
  createSubOrgPayloadForNewUser,
} from "../utils/auth.utils";

import { TokenType, UserTokenPayload } from "../types/tokens.types";
import {
  turnkeyClient,
  defaultOrganizationId,
  apiBaseUrl,
} from "../config/turnkey.config";

import { ExpressError, UnauthorizedUserError } from "../errors/customErrors";
import { deleteUnusedDerivativeRooms } from "../utils/websocket.utils";
import { deleteUserMessage } from "../utils/message.utils";

config();

const delegatedUserPublicKey = process.env.TURNKEY_DELEGATED_PUBLIC_KEY!;
const delegatedUserPrivateKey = process.env.TURNKEY_DELEGATED_PRIVATE_KEY!;

const walletSignIn = async (req: Request, res: Response) => {
  const { address, publicKey, signature } = req.body;

  const validCredentials = await areCredentialsValid(
    address,
    publicKey,
    signature,
  );

  if (!validCredentials) throw new ExpressError("Invalid Credentials", 422);
  deleteUserMessage(address);

  const compressedPublicKey = compressPublicKey(publicKey);
  let walletAddress, userOrganizationId;

  const { organizationIds } = await turnkeyClient.getSubOrgIds({
    organizationId: defaultOrganizationId,
    filterType: "PUBLIC_KEY",
    filterValue: compressedPublicKey,
  });

  if (organizationIds[0]) {
    userOrganizationId = organizationIds[0];

    const { wallets } = await turnkeyClient.getWallets({
      organizationId: userOrganizationId,
    });
    const { account } = await turnkeyClient.getWalletAccount({
      walletId: wallets[0].walletId,
      organizationId: userOrganizationId,
    });
    walletAddress = account.address;
  } else {
    const subOrgPayload = createSubOrgPayloadForNewUser(
      compressedPublicKey,
      delegatedUserPublicKey,
    );
    const { rootUserIds, subOrganizationId, wallet } =
      await turnkeyClient.createSubOrganization(subOrgPayload);

    if (!rootUserIds)
      throw new ExpressError(
        "Something went wrong while registering new user",
        500,
      );

    const [newUserId, delegatedUserId] = rootUserIds;

    const delegatedTurnkeyClient = new Turnkey({
      apiBaseUrl,
      defaultOrganizationId: subOrganizationId,
      apiPrivateKey: delegatedUserPrivateKey,
      apiPublicKey: delegatedUserPublicKey,
    }).apiClient();

    const policyPayload =
      createDelegatedTransactionsPolicyPayload(delegatedUserId);
    await delegatedTurnkeyClient.createPolicy(policyPayload);

    await delegatedTurnkeyClient.updateRootQuorum({
      threshold: 1,
      userIds: [newUserId],
    });

    userOrganizationId = subOrganizationId;
    [walletAddress] = wallet!.addresses;
  }

  const tokenPayload: UserTokenPayload = {
    organizationId: userOrganizationId,
    walletAccountAddress: walletAddress,
    tokenType: TokenType.session,
  };

  createJwtCookies({ res, tokenPayload });
  return res.json({ organizationId: userOrganizationId, walletAddress });
};

const createNewTokens = (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) throw new UnauthorizedUserError("missing refresh token");

  let tokenPayload;
  try {
    tokenPayload = validateToken(refreshToken, TokenType.refresh);
  } catch (err) {
    throw new UnauthorizedUserError("invalid refresh token");
  }

  createJwtCookies({ res, tokenPayload });
  return res.status(201).json({ ok: true });
};

const walletLogOut = async (req: Request, res: Response) => {
  res.cookie("sessionToken", "", { maxAge: 0 });
  res.cookie("refreshToken", "", { maxAge: 0 });
  return res.status(200).json({ ok: true });
};

export { walletSignIn, createNewTokens, walletLogOut };
