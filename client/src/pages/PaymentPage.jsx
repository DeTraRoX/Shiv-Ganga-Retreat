import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import SEO from '../components/SEO';
import BookingSummary from '../components/BookingSummary';
import PaymentSection from '../components/PaymentSection';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { bookingsAPI, saveBookingAccessToken } from '../services/api';

const PaymentPage = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('bookingId');
  const urlToken = searchParams.get('token') || '';
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookingId) {
      setError('Invalid booking');
      setLoading(false);
      return;
    }
    if (urlToken) {
      saveBookingAccessToken(bookingId, urlToken);
    }
    bookingsAPI
      .getById(bookingId, urlToken)
      .then(({ data }) => setBooking(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [bookingId, urlToken]);

  if (loading) return <LoadingSpinner size="lg" className="min-h-screen pt-28" />;

  return (
    <>
      <SEO title="Payment" description="Complete your payment securely." path="/payment" noindex />
      <section className="pt-28 section-padding bg-cream min-h-screen">
        <div className="container-custom max-w-4xl">
          <h1 className="text-3xl font-display font-bold text-teal-900 mb-8">Complete Payment</h1>
          {error && (
            <div className="mb-6">
              <ErrorMessage message={error} />
              <div className="mt-4 flex flex-wrap gap-3">
                <Link to="/booking" className="btn-primary inline-block">Start New Booking</Link>
                <Link to="/track-booking" className="btn-secondary inline-block">Track Existing Booking</Link>
              </div>
            </div>
          )}
          {booking && (
            <div className="grid lg:grid-cols-2 gap-8">
              <PaymentSection booking={booking} />
              <BookingSummary booking={booking} room={booking.room} />
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default PaymentPage;
