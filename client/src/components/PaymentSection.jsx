import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Clock, CreditCard, CheckCircle2, Smartphone } from 'lucide-react';
import { paymentsAPI } from '../services/api';
import { formatCurrency, loadRazorpayScript } from '../utils/helpers';
import { hotelInfo } from '../data/hotelInfo';
import Logo from './Logo';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

const PaymentSection = ({ booking }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoOrder, setDemoOrder] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(null);

  useEffect(() => {
    if (!booking?.holdExpiresAt) return;
    const updateTimer = () => {
      const diff = Math.max(0, Math.floor((new Date(booking.holdExpiresAt) - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [booking?.holdExpiresAt]);

  useEffect(() => {
    if (booking?.paymentStatus === 'paid') {
      navigate(`/booking-confirmation/${booking._id}`);
    }
  }, [booking, navigate]);

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handlePayment = async () => {
    setLoading(true);
    setError('');

    try {
      const { data } = await paymentsAPI.createOrder({ bookingId: booking._id });
      const { orderId, amount, keyId, gateway, mode } = data.data;

      if (gateway === 'razorpay_demo' || mode === 'demo') {
        setDemoOrder({ orderId, amount });
        setLoading(false);
        return;
      }

      if (!keyId) {
        throw new Error('Payment gateway is not configured. Please contact the hotel.');
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Failed to load Razorpay checkout. Please check your internet connection.');
      }

      const options = {
        key: keyId,
        amount: Math.round(amount * 100),
        currency: 'INR',
        name: hotelInfo.name,
        description: `Booking ${booking.bookingId} · Rooms: ${(booking.assignedRoomNumbers || []).join(', ')}`,
        order_id: orderId,
        prefill: {
          name: booking.guestName,
          email: booking.email,
          contact: booking.phone,
        },
        theme: { color: '#0d4f4f' },
        handler: async (response) => {
          try {
            const verifyRes = await paymentsAPI.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId: booking._id,
            });
            navigate(`/booking-confirmation/${verifyRes.data.data.booking._id}`);
          } catch (err) {
            setError(err.message);
          }
        },
        modal: {
          ondismiss: async () => {
            await paymentsAPI.reportFailure({
              orderId,
              bookingId: booking._id,
              reason: 'Payment modal closed by guest',
            });
            setError('Payment was cancelled. Your room hold remains active until timer expiry.');
            setLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', async (response) => {
        await paymentsAPI.reportFailure({
          orderId: response.error.metadata?.order_id,
          bookingId: booking._id,
          reason: response.error.description,
        });
        setError(response.error.description || 'Payment failed. Please try again.');
        setLoading(false);
      });

      razorpay.open();
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleDemoComplete = async (method) => {
    setLoading(true);
    setError('');
    try {
      const res = await paymentsAPI.simulateDemo({
        orderId: demoOrder.orderId,
        bookingId: booking._id,
        method,
      });
      navigate(`/booking-confirmation/${res.data.data.booking._id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (booking.paymentStatus === 'paid') return null;

  return (
    <div className="card-premium p-6 sm:p-8 border border-teal-900/10">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <Logo size="sm" linkTo={null} />
          <div>
            <h3 className="font-display font-bold text-xl text-teal-900">Secure Payment</h3>
            <p className="text-xs text-gray-500">Razorpay UPI · Cards · NetBanking</p>
          </div>
        </div>
        {secondsLeft !== null && (
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${
              secondsLeft < 180 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Hold: {formatTimer(secondsLeft)}
          </span>
        )}
      </div>

      {booking.assignedRoomNumbers?.length > 0 && (
        <div className="mb-5 p-4 rounded-xl bg-teal-50 border border-teal-100">
          <p className="text-xs uppercase tracking-wider font-semibold text-teal-700 mb-1">
            Allotted Room Unit(s) Reserved For You
          </p>
          <p className="font-display font-bold text-lg text-teal-900">
            Room {booking.assignedRoomNumbers.join(', ')} ({booking.room?.name})
          </p>
        </div>
      )}

      <div className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-600 mb-6 p-3.5 bg-emerald-50 rounded-xl border border-emerald-100">
        <Shield className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <span>
          256-bit encrypted checkout with server-side signature verification and instant channel-sync
          confirmation.
        </span>
      </div>

      {error && <ErrorMessage message={error} className="mb-4 p-4" onRetry={handlePayment} />}

      {!demoOrder ? (
        <button
          onClick={handlePayment}
          disabled={loading}
          className="btn-primary w-full py-4 text-base"
        >
          {loading ? (
            <LoadingSpinner size="sm" />
          ) : (
            <>
              <Lock className="w-4 h-4" />
              Pay {formatCurrency(booking.amount)} Securely
            </>
          )}
        </button>
      ) : (
        <div className="border-2 border-teal-800 rounded-2xl p-5 bg-teal-50/40 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-100 px-2.5 py-1 rounded-full">
              Razorpay Sandbox Test Mode
            </span>
            <span className="font-bold text-teal-900">{formatCurrency(demoOrder.amount)}</span>
          </div>
          <p className="text-xs text-gray-600">
            Live Razorpay keys are not yet configured in <code>server/.env</code>. Complete this
            cryptographically verified sandbox payment to test booking confirmation & channel
            locking:
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              onClick={() => handleDemoComplete('upi_demo')}
              disabled={loading}
              className="btn-primary text-sm py-3"
            >
              <Smartphone className="w-4 h-4" /> Simulate UPI Success
            </button>
            <button
              onClick={() => handleDemoComplete('card_demo')}
              disabled={loading}
              className="btn-secondary text-sm py-3"
            >
              <CreditCard className="w-4 h-4" /> Simulate Card Success
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setDemoOrder(null);
              setError('Test payment cancelled.');
            }}
            className="text-xs text-gray-500 hover:text-red-600 underline block mx-auto"
          >
            Cancel Test Payment
          </button>
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-center gap-4 text-xs text-gray-500">
        <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> UPI / QR</span>
        <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Visa / Mastercard / RuPay</span>
        <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> NetBanking</span>
      </div>
    </div>
  );
};

export default PaymentSection;
