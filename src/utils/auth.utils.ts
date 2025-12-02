import { TurnkeySDKApiTypes } from "@turnkey/sdk-server";
import { getUserMessage } from "./message.utils";
import { hashMessage, recoverPublicKey } from "viem";
import { hexToBytes, publicKeyToAddress } from "viem/utils";

const areCredentialsValid = async (
  address: string,
  publicKey: string,
  signature: string,
): Promise<boolean> => {
  const message = getUserMessage(address);
  if (!message || message.exp < Date.now()) return false;

  const hashedMessage = hashMessage(message.rawMessage);
  let derivedPubKey: `0x${string}`;

  try {
    derivedPubKey = await recoverPublicKey({
      hash: hashedMessage,
      signature: signature as `0x${string}`,
    });
  } catch (err) {
    console.log(err);
    return false;
  }
  if (derivedPubKey != publicKey) return false;

  const derivedAddress = publicKeyToAddress(derivedPubKey);
  if (derivedAddress != address) return false;

  return true;
};

const compressPublicKey = (publicKey: string): string => {
  const key = publicKey.slice(4);
  const x = key.slice(0, 64);
  const y = key.slice(64, 128);

  const yBytes = hexToBytes(`0x${y}`);
  const lastByte = yBytes[yBytes.length - 1];
  const prefix = lastByte % 2 == 0 ? "02" : "03";

  return `${prefix}${x}`;
};

const createSubOrgPayloadForNewUser = (
  walletPublicKey: string,
  delegatedUserPublicKey: string,
): TurnkeySDKApiTypes.TCreateSubOrganizationBody => ({
  subOrganizationName: `Trader-${walletPublicKey}`,
  rootQuorumThreshold: 1,
  rootUsers: [
    {
      userName: walletPublicKey,
      userEmail: `${walletPublicKey}@eth.com`,
      apiKeys: [
        {
          apiKeyName: "Wallet-API",
          publicKey: walletPublicKey,
          curveType: "API_KEY_CURVE_SECP256K1",
        },
      ],
      authenticators: [],
      oauthProviders: [],
    },
    {
      userName: "Delegated User",
      apiKeys: [
        {
          apiKeyName: "Delegatory",
          publicKey: delegatedUserPublicKey,
          curveType: "API_KEY_CURVE_P256",
        },
      ],
      authenticators: [],
      oauthProviders: [],
    },
  ],
  wallet: {
    walletName: "Perpetual Wallet",
    accounts: [
      {
        addressFormat: "ADDRESS_FORMAT_ETHEREUM",
        curve: "CURVE_SECP256K1",
        path: "m/44'/60'/0'/0/0",
        pathFormat: "PATH_FORMAT_BIP32",
      },
    ],
  },
});

const createDelegatedTransactionsPolicyPayload = (
  delegatedUserId: string,
): TurnkeySDKApiTypes.TCreatePolicyBody => ({
  policyName: "Sign transactions via delegated account.",
  effect: "EFFECT_ALLOW",
  consensus: `approvers.any(user, user.id == '${delegatedUserId}')`,
  condition: "activity.action=='SIGN'",
  notes: "IDK",
});

export {
  areCredentialsValid,
  compressPublicKey,
  createSubOrgPayloadForNewUser,
  createDelegatedTransactionsPolicyPayload,
};
