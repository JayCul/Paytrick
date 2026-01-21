# Paytrick

Professional README for the Paytrick built with x402 Payment Protocol service.

## Overview

Paytrick is a small NestJS service exposing APIs for merchants, payments and blockchain verification. It includes JWT-based authentication for protected endpoints and integrates with Ethereum-compatible networks for transaction verification.

## Features

- Merchant configuration management
- Payment intent and session lifecycle
- Blockchain transaction verification and utilities
- JWT auth for protected endpoints
- Swagger/OpenAPI documentation at `/api/docs`

## Quickstart

1. Install dependencies

```bash
pnpm install
```

2. Provide environment variables (see below) or create a `.env` in project root.

3. Start in development mode

```bash
pnpm run start:dev
```

By default the server listens on port `3001` (override with `API_PORT`).

## Required environment variables

- `MONGODB_URI` — MongoDB connection string (example: `mongodb://localhost:27017/pay-trick`)
- `JWT_SECRET` — secret used to sign JWTs (default provided in code if absent)
- Chain RPC endpoints (optional for blockchain features):
  - `ETHEREUM_MAINNET_RPC`
  - `ETHEREUM_SEPOLIA_RPC`
  - `POLYGON_MAINNET_RPC`

## Swagger / API docs

Open `http://localhost:<API_PORT>/api/docs` (default `http://localhost:3001/api/docs`).
Use the **Authorize** button to supply `Bearer <token>` for JWT-protected endpoints. Endpoints that require JWT will show a lock icon in Swagger UI.

## API Endpoints

The table below itemizes available APIs, HTTP method, path and whether a JWT is required.

| Area                | Method | Path                                                  | Auth Required | Description                                              |
| ------------------- | -----: | ----------------------------------------------------- | :-----------: | -------------------------------------------------------- |
| Health              |    GET | /api/health                                           |      No       | Health check                                             |
| Health              |    GET | /api/health/ready                                     |      No       | Readiness check                                          |
| Auth                |   POST | /api/auth/register                                    |      No       | Register a new user                                      |
| Auth                |   POST | /api/auth/login                                       |      No       | Login and receive JWT                                    |
| Payments            |   POST | /api/payments/intents                                 |      Yes      | Create a payment intent (JWT)                            |
| Payments            |    GET | /api/payments/intents/:id                             |      No       | Fetch payment intent by id                               |
| Payments            |   POST | /api/payments/sessions                                |      No       | Create a payment session for an intent                   |
| Payments            |    GET | /api/payments/sessions/:sessionId                     |      No       | Get session info                                         |
| Payments            |   POST | /api/payments/verify                                  |      No       | Verify payment session (mark complete)                   |
| Payments            |    GET | /api/payments/history/:clientId                       |      Yes      | Get payment history for a client (JWT)                   |
| Payments (advanced) |    GET | /api/v1/payments/intents/:intentId                    |      No       | Get advanced intent details                              |
| Payments (advanced) |   POST | /api/v1/payments/sessions/init                        |      No       | Initialize advanced session (returns challenge & header) |
| Payments (advanced) |   POST | /api/v1/payments/verify                               |      No       | Verify advanced payment with blockchain tx               |
| Payments (advanced) |    GET | /api/v1/payments/intents/:intentId/status             |      No       | Get intent status                                        |
| Payments (advanced) |    GET | /api/v1/payments/history/:merchantId                  |      Yes      | Merchant payment history (JWT)                           |
| Payments (advanced) |    GET | /api/v1/payments/stats/:merchantId                    |      Yes      | Merchant stats (JWT)                                     |
| Payments (advanced) |   POST | /api/v1/payments/refund                               |      Yes      | Refund a completed payment (JWT)                         |
| Merchant            |   POST | /api/v1/merchants/register                            |      Yes      | Register merchant config (JWT)                           |
| Merchant            |    GET | /api/v1/merchants/config/:merchantId                  |      Yes      | Get merchant config (JWT)                                |
| Merchant            |  PATCH | /api/v1/merchants/config/:merchantId                  |      Yes      | Update merchant config (JWT)                             |
| Merchant            |   POST | /api/v1/merchants/regenerate-api-key/:merchantId      |      Yes      | Regenerate merchant API key (JWT)                        |
| Merchant            |   POST | /api/v1/merchants/deactivate/:merchantId              |      Yes      | Deactivate merchant (JWT)                                |
| Blockchain          |    GET | /api/blockchain/networks                              |      No       | List configured networks                                 |
| Blockchain          |   POST | /api/blockchain/verify-transaction                    |      No       | Verify a transaction hash on a network                   |
| Blockchain          |    GET | /api/blockchain/transaction/:transactionHash/:network |      No       | Get transaction receipt/status                           |
| Blockchain          |    GET | /api/blockchain/gas-price/:network                    |      No       | Get gas price for network                                |
| Blockchain          |   POST | /api/blockchain/estimate-gas                          |      No       | Estimate gas for a transfer                              |
| Blockchain          |    GET | /api/blockchain/balance/:address/:network             |      No       | Get balance for address                                  |

## Sample request payloads

Below are example payloads for all controller endpoints. All examples are included in the Swagger docs for the corresponding endpoints.

### Authentication Endpoints

#### Register (POST /api/auth/register)

No JWT required.

```json
{
  "email": "user@example.com",
  "password": "securePassword",
  "walletAddress": "0xabc123..."
}
```

Response:

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "walletAddress": "0xabc123..."
  }
}
```

#### Login (POST /api/auth/login)

No JWT required.

```json
{
  "email": "user@example.com",
  "password": "securePassword"
}
```

Response:

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "walletAddress": "0xabc123..."
  }
}
```

### Payment Endpoints

#### Create Payment Intent (POST /api/payments/intents)

**JWT Required**

```json
{
  "merchantId": "merchant_123",
  "clientId": "client_123",
  "amount": 1000,
  "description": "Order payment",
  "metadata": {
    "orderId": "order_987"
  }
}
```

Response:

```json
{
  "success": true,
  "intentId": "abc123def456",
  "amount": 1000,
  "currency": "USD",
  "allowedNetworks": [
    "ethereum-mainnet",
    "ethereum-sepolia",
    "polygon-mainnet"
  ],
  "expiresAt": "2026-01-21T12:00:00.000Z"
}
```

#### Get Payment Intent (GET /api/payments/intents/:id)

No JWT required.

Response:

```json
{
  "intentId": "abc123def456",
  "amount": 1000,
  "currency": "USD",
  "status": "pending",
  "allowedNetworks": ["ethereum-mainnet"],
  "selectedNetwork": "ethereum-mainnet",
  "transactionHash": null,
  "expiresAt": "2026-01-21T12:00:00.000Z"
}
```

#### Initialize Payment Session (POST /api/payments/sessions/init)

No JWT required.

```json
{
  "intentId": "abc123def456",
  "clientAddress": "0xabc123def456...",
  "selectedNetwork": "ethereum-mainnet"
}
```

Response:

```json
{
  "sessionId": "session_xyz789",
  "challenge": "challenge_hash_value",
  "nonce": "nonce_value",
  "message": "Sign this message to verify ownership",
  "x402Header": "x402-1.0 pay_token=..., state=..."
}
```

#### Verify Payment (POST /api/payments/verify)

No JWT required. Verifies blockchain transaction and marks payment complete.

```json
{
  "sessionId": "session_xyz789",
  "intentId": "abc123def456",
  "transactionHash": "0x1234567890abcdef...",
  "blockchainNetwork": "ethereum-mainnet",
  "signature": "0xsignature...",
  "walletAddress": "0xabc123def456..."
}
```

Response (Success):

```json
{
  "success": true,
  "sessionId": "session_xyz789",
  "intentId": "abc123def456",
  "transactionHash": "0x1234567890abcdef...",
  "status": "completed"
}
```

Response (Pending - 402 Payment Required):

```json
{
  "success": false,
  "message": "Payment pending blockchain confirmation",
  "transactionHash": "0x1234567890abcdef...",
  "confirmations": 3,
  "requiredConfirmations": 6,
  "status": "pending_confirmation"
}
```

#### Get Payment Status (GET /api/payments/intents/:intentId/status)

No JWT required.

Response:

```json
{
  "intentId": "abc123def456",
  "status": "completed",
  "amount": 1000,
  "currency": "USD",
  "transactionHash": "0x1234567890abcdef...",
  "failureReason": null
}
```

#### Merchant Payment History (GET /api/payments/history/:merchantId)

**JWT Required**

Response:

```json
{
  "merchantId": "merchant_123",
  "payments": [
    {
      "intentId": "abc123def456",
      "amount": 1000,
      "status": "completed",
      "createdAt": "2026-01-20T10:30:00.000Z"
    }
  ]
}
```

#### Merchant Payment Stats (GET /api/payments/stats/:merchantId)

**JWT Required**

Response:

```json
{
  "merchantId": "merchant_123",
  "totalPayments": 5,
  "totalAmount": 5000,
  "averageAmount": 1000,
  "completedCount": 4,
  "failedCount": 1,
  "pendingCount": 0
}
```

#### Refund Payment (POST /api/payments/refund)

**JWT Required**

```json
{
  "intentId": "abc123def456",
  "reason": "customer_request"
}
```

Response:

```json
{
  "success": true,
  "intentId": "abc123def456",
  "status": "refunded",
  "reason": "customer_request"
}
```

### Merchant Configuration Endpoints

#### Register Merchant (POST /api/v1/merchants/register)

**JWT Required**

```json
{
  "merchantId": "merchant_123",
  "walletAddress": "0x123abc...",
  "supportedNetworks": ["ethereum-mainnet", "ethereum-sepolia"]
}
```

Response:

```json
{
  "merchantId": "merchant_123",
  "apiKey": "abc123def456...",
  "walletAddress": "0x123abc...",
  "supportedNetworks": ["ethereum-mainnet", "ethereum-sepolia"]
}
```

#### Get Merchant Config (GET /api/v1/merchants/config/:merchantId)

**JWT Required**

Response:

```json
{
  "merchantId": "merchant_123",
  "walletAddress": "0x123abc...",
  "supportedNetworks": ["ethereum-mainnet", "ethereum-sepolia"],
  "currency": "USD",
  "paymentFeePercentage": 2.5,
  "minPaymentAmount": 10,
  "maxPaymentAmount": 50000,
  "webhookUrl": "https://example.com/webhook",
  "isActive": true
}
```

#### Update Merchant Config (PATCH /api/v1/merchants/config/:merchantId)

**JWT Required**

```json
{
  "currency": "USD",
  "paymentFeePercentage": 2.5,
  "webhookUrl": "https://example.com/webhook",
  "isActive": true
}
```

Response:

```json
{
  "success": true,
  "merchantId": "merchant_123",
  "updated": ["currency", "paymentFeePercentage", "webhookUrl"]
}
```

#### Regenerate API Key (POST /api/v1/merchants/regenerate-api-key/:merchantId)

**JWT Required**

Response:

```json
{
  "merchantId": "merchant_123",
  "newApiKey": "new_api_key_value..."
}
```

#### Deactivate Merchant (POST /api/v1/merchants/deactivate/:merchantId)

**JWT Required**

Response:

```json
{
  "success": true,
  "merchantId": "merchant_123",
  "status": "deactivated"
}
```

### Blockchain Endpoints

#### Get Available Networks (GET /api/blockchain/networks)

No JWT required.

Response:

```json
[
  {
    "name": "ethereum-mainnet",
    "chainId": 1,
    "enabled": true
  },
  {
    "name": "ethereum-sepolia",
    "chainId": 11155111,
    "enabled": true
  }
]
```

#### Verify Transaction (POST /api/blockchain/verify-transaction)

No JWT required.

```json
{
  "transactionHash": "0x1234567890abcdef...",
  "blockchainNetwork": "ethereum-mainnet",
  "expectedAmount": "1000"
}
```

Response:

```json
{
  "transactionHash": "0x1234567890abcdef...",
  "isValid": true
}
```

#### Get Transaction Status (GET /api/blockchain/transaction/:transactionHash/:network)

No JWT required.

Response:

```json
{
  "transactionHash": "0x1234567890abcdef...",
  "blockNumber": 18500000,
  "confirmations": 10,
  "status": "confirmed",
  "gasUsed": "21000",
  "gasPrice": "30000000000"
}
```

#### Get Gas Price (GET /api/blockchain/gas-price/:network)

No JWT required.

Response:

```json
{
  "network": "ethereum-mainnet",
  "gasPrice": "45 Gwei"
}
```

#### Estimate Gas (POST /api/blockchain/estimate-gas)

No JWT required.

```json
{
  "network": "ethereum-mainnet",
  "toAddress": "0xabc123...",
  "amount": "0.01"
}
```

Response:

```json
{
  "estimatedGasCost": "0.0015"
}
```

#### Get Balance (GET /api/blockchain/balance/:address/:network)

No JWT required.

Response:

```json
{
  "address": "0xabc123...",
  "network": "ethereum-mainnet",
  "balance": "2.5"
}
```

## Sample request payloads

Below are example payloads. All examples are included in the Swagger docs for the corresponding endpoints.

### Register (no auth)

POST /api/auth/register

```json
{
  "email": "user@example.com",
  "password": "securePassword",
  "walletAddress": "0xabc123..."
}
```

### Login (no auth)

POST /api/auth/login

```json
{
  "email": "user@example.com",
  "password": "securePassword"
}
```

### Create payment intent (requires JWT)

POST /api/payments/intents

Request body (example):

```json
{
  "amount": 1000,
  "currency": "USD",
  "clientId": "client_123",
  "metadata": { "orderId": "order_987" },
  "blockchainNetwork": "ethereum-mainnet"
}
```

### Create payment session (no auth)

POST /api/payments/sessions

```json
{
  "paymentIntentId": "intent_123",
  "clientAddress": "0xabc..."
}
```

### Verify payment session (no auth)

POST /api/payments/verify

```json
{
  "sessionId": "sess_123",
  "trasactionHash": "0xtrasactionHash",
  "walletAddress": "0xabc..."
}
```

### Merchant register (requires JWT)

POST /api/v1/merchants/register

```json
{
  "merchantId": "merchant_123",
  "walletAddress": "0xabc...",
  "supportedNetworks": ["ethereum-mainnet"]
}
```

### Advanced verify (no auth)

POST /api/v1/payments/verify

```json
{
  "sessionId": "sess_123",
  "intentId": "intent_123",
  "transactionHash": "0xtx...",
  "blockchainNetwork": "ethereum-mainnet",
  "signature": "0xsignature",
  "walletAddress": "0xabc..."
}
```

## Using Swagger to authorize

1. Open `/api/docs`.
2. Click **Authorize**.
3. Enter `Bearer <your-jwt-token>` into the value field and submit.

Endpoints that require JWT will show a lock icon; once authorized, Swagger will send the token in the `Authorization` header for those endpoints.

## Notes & Next steps

- I added Swagger/OpenAPI support and example bodies for major endpoints. To improve docs further I can:
  - Convert all inline body types to explicit DTO classes and annotate with `@ApiProperty` for full schema generation.
  - Add `@ApiResponse` and richer response examples.
  - Add unit/e2e tests for key flows.

If you want, I can proceed to convert the remaining inline request bodies into DTOs so the OpenAPI schemas are complete.

---

If you'd like, I can now start the dev server to confirm docs load locally.
