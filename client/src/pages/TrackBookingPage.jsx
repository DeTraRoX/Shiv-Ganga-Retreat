import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  BedDouble,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
} from 'lucide-react';
import SEO from '../components/SEO';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Modal from '../components/Modal';
import { bookingsAPI, saveBookingAccessToken } from '../services/api';
import { formatCurrency, formatDate } from '../utils/helpers';

const TrackBookingPage = () => {
  const [searchParams] = useSearchParams();
  const [bookingId, setBookingId] = useState(searchParams.get('ref') || '');
  const [contact, setContact] = useState('');
  const [booking, setBooking] = useState(null);
  const [accessToken, setAccessToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelMessage, setCancelMessage] = useState('');
  const [error, setError] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setCancelMessage('');
    setBooking(null);
    try {
      const { data } = await bookingsAPI.lookup({
        bookingId: bookingId.trim(),
        contact: contact.trim(),
      });
      if (data.accessToken) {
        saveBookingAccessToken(data.data._id, data.accessToken);
        setAccessToken(data.accessToken);
      }
      setBooking(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!booking) return;
    setCancelling(true);
    setError('');
    try {
      const { data } = await bookingsAPI.cancel(
        booking._id,
        { reason: cancelReason, bookingId: booking.bookingId, contact: contact.trim() },
        accessToken
      );
      setBooking(data.data);
      setCancelMessage(data.message);
      setCancelModalOpen(false);
    } catch (err) {
      setError(err.message);
      setCancelModalOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const policy = booking?.cancellationPolicy;
  const canCancel = Boolean(policy?.allowed && booking?.bookingStatus !== 'cancelled');

  return (
    <>
      <SEO
        title="Track or Cancel Your Booking"
        description="Look up your reservation, check allotted room numbers, or cancel in accordance with our 48-hour cancellation policy."
        path="/track-booking"
      />
      <section className="pt-28 pb-10 bg-teal-gradient text-white">
        <div className="container-custom px-4 sm:px-6 lg:px-8 pt-6 pb-6">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            Manage or Cancel Booking
          </h1>
          <p className="text-white/80">
            Verify your Booking ID and registered email or phone number to view your allotted room,
            receipt, or request a policy-compliant cancellation.
          </p>
        </div>
      </section>

      <section className="section-padding bg-cream min-h-[60vh]">
        <div className="container-custom max-w-2xl">
          <form onSubmit={handleLookup} className="card-premium p-6 sm:p-8 space-y-4 mb-8">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-field">Booking Reference ID *</label>
                <input
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  placeholder="e.g. SGR-M4X2K-91AB"
                  className="input-field uppercase"
                  required
                />
              </div>
              <div>
                <label className="label-field">Registered Email or Phone *</label>
                <input
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email or 10-digit mobile"
                  className="input-field"
                  required
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <Search className="w-4 h-4" /> Verify & View Reservation
                </>
              )}
            </button>
            <p className="text-xs text-stone-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Protected with contact verification and scoped access tokens
            </p>
          </form>

          {error && <ErrorMessage message={error} className="p-4 mb-6" />}

          {cancelMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium">
              {cancelMessage}
            </div>
          )}

          {booking && (
            <div className="card-premium p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div>
                  <span className="text-xs font-mono text-gray-500">{booking.bookingId}</span>
                  <h2 className="text-2xl font-display font-bold text-teal-900">
                    {booking.guestName}
                  </h2>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                    booking.bookingStatus === 'confirmed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : booking.bookingStatus === 'cancelled'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {booking.bookingStatus}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-teal-50/70">
                  <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <BedDouble className="w-4 h-4 text-teal-700" /> Room & Allotment
                  </p>
                  <p className="font-semibold text-teal-900">{booking.room?.name}</p>
                  <p className="text-xs text-teal-700 mt-1">
                    {booking.bookingStatus === 'cancelled'
                      ? 'Room allotment released'
                      : `Room No(s): ${booking.assignedRoomNumbers?.join(', ') || 'Pending'}`}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-gold-50/70">
                  <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-gold-700" /> Stay Dates
                  </p>
                  <p className="font-semibold text-teal-900">
                    {formatDate(booking.checkIn)} — {formatDate(booking.checkOut)}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {booking.numberOfNights} night(s) · {formatCurrency(booking.amount)} (
                    {booking.paymentStatus})
                  </p>
                </div>
              </div>

              {booking.bookingStatus === 'cancelled' ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-sm text-red-900 space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <XCircle className="w-4 h-4 text-red-600" /> Reservation Cancelled
                  </p>
                  {booking.refundAmount > 0 && (
                    <p className="text-xs">
                      Refund Processed: <strong>{formatCurrency(booking.refundAmount)}</strong>
                      {booking.retentionAmount > 0
                        ? ` (Retention fee: ${formatCurrency(booking.retentionAmount)})`
                        : ' (100% Free Cancellation)'}
                    </p>
                  )}
                  {booking.cancellationReason && (
                    <p className="text-xs text-red-700">Reason: {booking.cancellationReason}</p>
                  )}
                </div>
              ) : (
                policy && (
                  <div className="p-4 rounded-xl bg-sand/70 border border-gold-200/70 space-y-3 text-sm">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle
                        className={`w-5 h-5 shrink-0 mt-0.5 ${
                          policy.tier === 'free_cancellation'
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}
                      />
                      <div>
                        <p className="font-semibold text-teal-900">Cancellation Policy Status</p>
                        <p className="text-xs text-stone-600 mt-1">
                          {policy.policySummary || policy.reason}
                        </p>
                      </div>
                    </div>
                    {booking.paymentStatus === 'paid' && policy.allowed && (
                      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gold-200/60 text-xs">
                        <div>
                          <span className="text-stone-500 block">Retention Charge</span>
                          <span className="font-bold text-teal-900">
                            {formatCurrency(policy.retentionAmount)}
                          </span>
                        </div>
                        <div>
                          <span className="text-stone-500 block">Refundable Amount</span>
                          <span className="font-bold text-emerald-700">
                            {formatCurrency(policy.refundAmount)} ({policy.refundPercent}%)
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap gap-3">
                  {booking.paymentStatus === 'pending' &&
                    booking.bookingStatus !== 'cancelled' && (
                      <Link
                        to={`/payment?bookingId=${booking._id}`}
                        className="btn-primary text-sm"
                      >
                        Complete Payment
                      </Link>
                    )}
                  {booking.paymentStatus === 'paid' && (
                    <Link
                      to={`/booking-confirmation/${booking._id}`}
                      className="btn-secondary text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" /> View / Print Receipt
                    </Link>
                  )}
                </div>

                {canCancel && (
                  <button
                    type="button"
                    onClick={() => setCancelModalOpen(true)}
                    className="px-5 py-2.5 rounded-full border-2 border-red-600 text-red-700 font-semibold text-sm hover:bg-red-600 hover:text-white transition"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Confirm Booking Cancellation"
      >
        {booking && policy && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-1.5">
              <p className="font-semibold">Policy Summary ({booking.bookingId})</p>
              <p className="text-xs">{policy.policySummary}</p>
              {booking.paymentStatus === 'paid' && (
                <p className="text-xs font-semibold pt-1">
                  Refund: {formatCurrency(policy.refundAmount)} · Retention:{' '}
                  {formatCurrency(policy.retentionAmount)}
                </p>
              )}
            </div>

            <div>
              <label className="label-field">Reason for Cancellation (Optional)</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={3}
                className="input-field resize-none"
                placeholder="Change of travel plans, medical schedule update..."
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="btn-secondary flex-1 text-sm py-2.5"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="flex-1 py-2.5 rounded-full bg-red-600 text-white font-semibold text-sm hover:bg-red-700 disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default TrackBookingPage;
