# Falcon

Falcon is the first backend of [Falq](https://falq-temp.vercel.app), a
perpetual-futures decentralized exchange (DEX) on the
[Injective](https://injective.com) chain. It signs users in with their wallet,
gives each user a Turnkey-managed trading wallet, places and cancels orders on
their behalf, and streams live market data to the browser over Socket.IO.

Falq's current backend is a rewrite of this service on Bun, Hono and
PostgreSQL. Falcon is kept as the working first version.

## Features

- **Wallet sign-in.** The client signs a one-time message with its Ethereum
  wallet. The server checks the signature, then finds or creates the user's
  Turnkey sub-organization and wallet.
- **Delegated signing.** Each new sub-organization gets a policy that lets a
  delegated server key sign transactions, so users trade without a wallet
  popup on every order.
- **Trading.** Market and limit orders, closing positions, cancelling orders
  and fund transfers, built as EIP-712 transactions and broadcast to Injective.
- **Live orderbooks.** Orderbooks of the most traded markets stay in memory and
  stream to clients in Socket.IO rooms, with selectable price steps.
- **Live account data.** Mark prices go to every client. Trades, positions,
  orders and portfolio updates go to each signed-in user.
- **Rate limiting.** A per-IP, per-event token bucket guards socket connections
  and events. A background job drops buckets that have refilled.
- **Self-healing feeds.** A watchdog restarts the orderbook streams when the top
  markets have not updated for 5 minutes.

## Tech stack

TypeScript, Bun, Express 5, Socket.IO, Injective TS SDK
(`@injectivelabs/sdk-ts`), Turnkey (`@turnkey/sdk-server`), viem, JWT,
oxlint, oxfmt. Deployed on Railway.

## Getting started

Requirements: [Bun](https://bun.sh) 1.3 or later, and a
[Turnkey](https://www.turnkey.com) organization with an API key pair.

```sh
bun install
cp .env.example .env   # then fill in the values
bun run dev            # http://localhost:3000
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | Port for HTTP and Socket.IO. Defaults to 3000 |
| `JWT_SESSION_SECRET_KEY` | Signs the short-lived session token |
| `JWT_REFRESH_SECRET_KEY` | Signs the refresh token |
| `ORGANIZATION_ID` | Turnkey parent organization |
| `TURNKEY_ROOT_PUBLIC_KEY`, `TURNKEY_ROOT_PRIVATE_KEY` | API key pair of the parent organization |
| `TURNKEY_DELEGATED_PUBLIC_KEY`, `TURNKEY_DELEGATED_PRIVATE_KEY` | API key pair that signs transactions for users |

Allowed CORS origins are set in `src/server.ts` and `src/index.ts`.

### Scripts

| Command | What it does |
| --- | --- |
| `bun run dev` | Start with file watching |
| `bun run build` | Compile to `dist/` with `tsc` |
| `bun run start` | Run the compiled server |
| `bun run lint` | Lint with oxlint |
| `bun run format` | Format `src/` with oxfmt |
| `bun run check` | Lint, check formatting and typecheck |

## HTTP API

Routes under `/transactions` and `/blocks` need the `sessionToken` cookie that
sign-in sets.

| Method | Path | Purpose |
| --- | --- | --- |
| `PUT` | `/message/get-raw-message` | Get the one-time message a wallet must sign |
| `PUT` | `/auth/wallet-sign-in` | Verify the signature, set session and refresh cookies |
| `POST` | `/auth/create-new-tokens` | Issue new tokens from the refresh cookie |
| `POST` | `/auth/wallet-log-out` | Clear the auth cookies |
| `POST` | `/transactions/create-market-order` | Open a market order |
| `POST` | `/transactions/close-market-order` | Close a position |
| `POST` | `/transactions/create-limit-order` | Place a limit order |
| `POST` | `/transactions/cancel-limit-order` | Cancel a limit order |
| `POST` | `/transactions/transfer-funds` | Send funds to another address |
| `GET` | `/blocks/prefetch-latest-block` | Latest block, for building transactions |

### Sign-in flow

1. `PUT /message/get-raw-message` with `{ address }`. The message is valid for
   15 minutes.
2. The wallet signs the message.
3. `PUT /auth/wallet-sign-in` with `{ address, publicKey, signature }`. The
   response has the user's `organizationId` and trading `walletAddress`, and
   sets `sessionToken` (15 minutes) and `refreshToken` (1 hour) as HTTP-only
   cookies.

## WebSocket API (Socket.IO)

Connect with credentials so the session cookie is sent.

Events the client sends:

| Event | Arguments | Purpose |
| --- | --- | --- |
| `join-derivative-room` | `marketId`, callback | Subscribe to a market's orderbook and trades |
| `change-orderbook-step` | `marketId`, `step`, callback | Change the price step of the orderbook |

Both events are rate limited. A limited request gets an error with
`code: "RATE_LIMITED"` and `retryAfterSeconds` in the callback.

Events the server sends: `orderbook`, `trade`, `batched_trades`, `markprice`,
`portfolio`, `wallet_trades`, `latest_order`, `latest_position`.

## Project structure

```
src/
  index.ts        HTTP and Socket.IO server, startup
  server.ts       Express app and routes
  routes/         HTTP routes
  controllers/    Request and socket event handlers
  services/       Orderbook, trade, mark price and portfolio streams
  middlewares/    Auth, socket auth, rate limiting, errors
  jobs/           Background cleanup and the orderbook watchdog
  config/         Markets, rate limits, Turnkey and stream clients
  utils/          Transactions, tokens, orderbook helpers
  types/          Shared types
  errors/         Error classes
```
