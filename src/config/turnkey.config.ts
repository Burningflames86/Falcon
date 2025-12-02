import { Turnkey } from "@turnkey/sdk-server";
import { config } from "dotenv";

config();

const apiBaseUrl = "https://api.turnkey.com";
const apiPrivateKey = process.env.TURNKEY_ROOT_PRIVATE_KEY!;
const apiPublicKey = process.env.TURNKEY_ROOT_PUBLIC_KEY!;
const defaultOrganizationId = process.env.ORGANIZATION_ID!;

const turnkeyClient = new Turnkey({
  apiBaseUrl,
  apiPrivateKey,
  apiPublicKey,
  defaultOrganizationId,
}).apiClient();

export { turnkeyClient, apiBaseUrl, apiPublicKey, defaultOrganizationId };
