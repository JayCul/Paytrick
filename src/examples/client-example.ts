// Example: How to integrate x402 payment protocol on the client side
import axios from 'axios';

// Configuration
const PAYMENT_API_BASE_URL = 'http://localhost:3001/api/v1';
const MERCHANT_ID = 'your-merchant-id';

// Step 1: Create a payment intent
export async function createPaymentIntent(clientId: string, amount: number) {
  const response = await axios.post(`${PAYMENT_API_BASE_URL}/payments`, {
    merchantId: MERCHANT_ID,
    clientId,
    amount,
    description: 'Purchase of premium feature',
    metadata: { orderId: '123' },
  });

  return response.data;
}

// Step 2: Initialize payment session
export async function initializePaymentSession(
  intentId: string,
  clientAddress: string,
  selectedNetwork = 'ethereum-sepolia',
) {
  const response = await axios.post(
    `${PAYMENT_API_BASE_URL}/payments/sessions/init`,
    {
      intentId,
      clientAddress,
      selectedNetwork,
    },
  );

  return response.data;
}

// Step 3: Sign the challenge with wallet
export async function signPaymentChallenge(message: string, signer: any) {
  // Assuming ethers.js signer
  const signature = await signer.signMessage(message);
  return signature;
}

// Step 4: Verify payment on backend
export async function verifyPaymentOnChain(
  sessionId: string,
  intentId: string,
  transactionHash: string,
  blockchainNetwork: string,
  signature: string,
  walletAddress: string,
) {
  const response = await axios.post(`${PAYMENT_API_BASE_URL}/payments/verify`, {
    sessionId,
    intentId,
    transactionHash,
    blockchainNetwork,
    signature,
    walletAddress,
  });

  return response.data;
}

// Complete flow example
export async function completePaymentFlow(
  clientId: string,
  amount: number,
  walletAddress: string,
  signer: any,
) {
  // Step 1: Create payment intent
  const { intentId } = await createPaymentIntent(clientId, amount);
  console.log('Payment intent created:', intentId);

  // Step 2: Initialize session and get challenge
  const { sessionId, message, selectedNetwork } =
    await initializePaymentSession(intentId, walletAddress, 'ethereum-sepolia');
  console.log('Payment session initialized:', sessionId);

  // Step 3: Sign challenge
  const signature = await signPaymentChallenge(message, signer);
  console.log('Challenge signed');

  // Step 4: Send transaction (mock example - replace with actual tx)
  const transactionHash = '0x' + Array(64).fill(0).join(''); // Mock tx hash
  console.log('Transaction sent:', transactionHash);

  // Step 5: Verify on backend
  const result = await verifyPaymentOnChain(
    sessionId,
    intentId,
    transactionHash,
    'ethereum-sepolia',
    signature,
    walletAddress,
  );
  console.log('Payment verified:', result);

  return result;
}
