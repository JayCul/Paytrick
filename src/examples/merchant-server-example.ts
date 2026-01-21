// Example: Merchant server integration
import axios from 'axios';

const PAYMENT_API_BASE_URL = 'http://localhost:3001/api/v1';
const MERCHANT_ID = 'my-merchant-id';
const API_TOKEN = 'your-jwt-token';

const headers = {
  Authorization: `Bearer ${API_TOKEN}`,
};

// Example 1: Register as merchant
export async function registerAsMerchant(walletAddress: string) {
  const response = await axios.post(
    `${PAYMENT_API_BASE_URL}/merchants/register`,
    {
      merchantId: MERCHANT_ID,
      walletAddress,
      supportedNetworks: [
        'ethereum-mainnet',
        'ethereum-sepolia',
        'polygon-mainnet',
      ],
    },
    { headers },
  );

  console.log('Merchant registered:', response.data);
  return response.data;
}

// Example 2: Get merchant config
export async function getMerchantConfig() {
  const response = await axios.get(
    `${PAYMENT_API_BASE_URL}/merchants/config/${MERCHANT_ID}`,
    { headers },
  );

  return response.data;
}

// Example 3: Update payment settings
export async function updatePaymentSettings(settings: {
  paymentFeePercentage?: number;
  minPaymentAmount?: number;
  maxPaymentAmount?: number;
  webhookUrl?: string;
}) {
  const response = await axios.patch(
    `${PAYMENT_API_BASE_URL}/merchants/config/${MERCHANT_ID}`,
    settings,
    { headers },
  );

  return response.data;
}

// Example 4: Get payment history
export async function getPaymentHistory() {
  const response = await axios.get(
    `${PAYMENT_API_BASE_URL}/payments/history/${MERCHANT_ID}`,
    { headers },
  );

  return response.data;
}

// Example 5: Get payment stats
export async function getPaymentStats() {
  const response = await axios.get(
    `${PAYMENT_API_BASE_URL}/payments/stats/${MERCHANT_ID}`,
    { headers },
  );

  return response.data;
}

// Example 6: Refund a payment
export async function refundPayment(intentId: string, reason: string) {
  const response = await axios.post(
    `${PAYMENT_API_BASE_URL}/payments/refund`,
    { intentId, reason },
    { headers },
  );

  return response.data;
}

// Example 7: Monitor payment status
export async function monitorPaymentStatus(intentId: string) {
  const response = await axios.get(
    `${PAYMENT_API_BASE_URL}/payments/intents/${intentId}/status`,
    { headers },
  );

  return response.data;
}
