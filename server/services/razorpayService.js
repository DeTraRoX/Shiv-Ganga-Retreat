import Razorpay from 'razorpay';
import crypto from 'crypto';

let razorpayInstance = null;

const PLACEHOLDER_VALUES = new Set([
  '',
  'your_razorpay_key_id',
  'your_razorpay_key_secret',
  'rzp_test_placeholder',
]);

export const isRazorpayConfigured = () => {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  return Boolean(
    keyId &&
      keySecret &&
      !PLACEHOLDER_VALUES.has(keyId) &&
      !PLACEHOLDER_VALUES.has(keySecret) &&
      keyId.startsWith('rzp_')
  );
};

export const isPaymentDemoMode = () => {
  if (process.env.PAYMENT_DEMO_MODE === 'true') return true;
  return !isRazorpayConfigured() && process.env.NODE_ENV !== 'production';
};

export const getRazorpayMode = () => {
  if (isRazorpayConfigured()) {
    return process.env.RAZORPAY_KEY_ID.startsWith('rzp_live_') ? 'live' : 'test';
  }
  return isPaymentDemoMode() ? 'demo' : 'unconfigured';
};

export const getRazorpay = () => {
  if (!isRazorpayConfigured()) {
    throw new Error('Razorpay credentials not configured');
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID.trim(),
      key_secret: process.env.RAZORPAY_KEY_SECRET.trim(),
    });
  }
  return razorpayInstance;
};

const getSigningSecret = () => {
  if (isRazorpayConfigured()) {
    return process.env.RAZORPAY_KEY_SECRET.trim();
  }
  return process.env.JWT_SECRET || 'shiv-ganga-demo-payment-secret';
};

export const createRazorpayOrder = async (amount, receipt, notes = {}) => {
  if (isRazorpayConfigured()) {
    const razorpay = getRazorpay();
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt,
      notes,
    });
    return { ...order, gateway: 'razorpay' };
  }

  if (isPaymentDemoMode()) {
    return {
      id: `order_demo_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`,
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt,
      notes,
      status: 'created',
      gateway: 'razorpay_demo',
    };
  }

  throw new Error('Razorpay payment gateway is not configured');
};

export const signDemoPayment = (orderId, paymentId) => {
  const body = `${orderId}|${paymentId}`;
  return crypto.createHmac('sha256', getSigningSecret()).update(body).digest('hex');
};

export const verifyPaymentSignature = (orderId, paymentId, signature) => {
  if (!orderId || !paymentId || !signature) return false;
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(body)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const sigBuf = Buffer.from(String(signature), 'utf8');
  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
};

export const verifyWebhookSignature = (rawBody, signature) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const sigBuf = Buffer.from(String(signature), 'utf8');
  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
};

export const refundRazorpayPayment = async (paymentId, amountInINR) => {
  if (!isRazorpayConfigured()) {
    return {
      id: `rfnd_demo_${Date.now().toString(36)}`,
      amount: Math.round(amountInINR * 100),
      status: 'processed',
    };
  }
  const razorpay = getRazorpay();
  return razorpay.payments.refund(paymentId, {
    amount: Math.round(amountInINR * 100),
  });
};

export const getRazorpayKeyId = () =>
  isRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID.trim() : '';
