const crypto = require('crypto');
const env = require('../config/env');

function isRazorpayConfigured() {
  return Boolean(env.razorpay.keyId && env.razorpay.keySecret);
}

function getPaymentGatewayInfo() {
  return {
    provider: 'razorpay',
    configured: isRazorpayConfigured(),
    keyIdPublic: env.razorpay.keyId ? `${env.razorpay.keyId.slice(0, 8)}***` : null,
    supportedCurrencies: ['INR', 'USD'],
  };
}

function safeHexEqual(expectedHex, providedHex) {
  if (!expectedHex || !providedHex) return false;
  try {
    const a = Buffer.from(String(expectedHex), 'hex');
    const b = Buffer.from(String(providedHex), 'hex');
    if (a.length === 0 || a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch (_err) {
    return false;
  }
}

function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  if (!env.razorpay.keySecret || !orderId || !paymentId || !signature) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return safeHexEqual(expected, signature);
}

function verifyRazorpayWebhookSignature({ rawBody, signature }) {
  if (!env.razorpay.webhookSecret || !rawBody || !signature) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpay.webhookSecret)
    .update(rawBody)
    .digest('hex');
  return safeHexEqual(expected, signature);
}

module.exports = {
  isRazorpayConfigured,
  getPaymentGatewayInfo,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
};
