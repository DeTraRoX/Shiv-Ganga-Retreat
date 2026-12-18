import { useEffect, useState, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle, Printer, Download, Home, BedDouble, XCircle } from 'lucide-react';
import SEO from '../components/SEO';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { bookingsAPI, saveBookingAccessToken } from '../services/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import Logo from '../components/Logo';
import { hotelInfo, getTelLink, getDirectionsLink } from '../data/hotelInfo';

const BookingConfirmationPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const urlToken = searchParams.get('token') || '';
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const printRef = useRef(null);

  useEffect(() => {
    if (urlToken) saveBookingAccessToken(id, urlToken);
    bookingsAPI
      .getById(id, urlToken)
      .then(({ data }) => setBooking(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, urlToken]);

  const handlePrint = () => window.print();

  const handleDownload = () => {
    const content = printRef.current?.innerText || '';
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-${booking?.bookingId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-screen pt-28" />;
  if (error) {
    return (
      <div className="pt-28 section-padding max-w-xl mx-auto">
        <ErrorMessage message={error} className="mb-4" />
        <Link to="/track-booking" className="btn-primary">
          Verify & View My Booking
        </Link>
      </div>
    );
  }

  const isCancelled = booking.bookingStatus === 'cancelled';

  return (
    <>
      <SEO
        title={isCancelled ? 'Booking Cancelled' : 'Booking Confirmed'}
        description={`Your booking details at Hotel Shiv Ganga Retreat, Rishikesh.`}
        noindex
      />
      <section className="pt-28 section-padding bg-cream min-h-screen">
        <div className="container-custom max-w-2xl">
          <div ref={printRef} className="card-premium p-8 md:p-12 text-center">
            <Logo size="lg" linkTo={null} className="mx-auto mb-4" />
            {isCancelled ? (
              <XCircle className="w-14 h-14 text-red-500 mx-auto mb-3" />
            ) : (
              <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
            )}
            <h1 className="text-3xl font-display font-bold text-teal-900 mb-2">
              {isCancelled ? 'Booking Cancelled' : 'Booking Confirmed'}
            </h1>
            <p className="text-gray-600 mb-6">
              {isCancelled
                ? 'This reservation has been cancelled and room inventory has been released.'
                : `Thank you for choosing ${hotelInfo.name}. Your room allocation is locked across all channels.`}
            </p>

            {!isCancelled && booking.assignedRoomNumbers?.length > 0 && (
              <div className="inline-flex items-center gap-2 bg-gold-50 border border-gold-200 text-teal-900 px-5 py-2.5 rounded-full font-semibold mb-6">
                <BedDouble className="w-5 h-5 text-gold-600" />
                Allotted Room Number(s): {booking.assignedRoomNumbers.join(', ')}
              </div>
            )}

            <div className="bg-teal-50/70 rounded-2xl p-6 text-left space-y-3 mb-8 text-sm">
              {[
                ['Booking Reference', booking.bookingId],
                ['Guest Name', booking.guestName],
                ['Room Category', booking.room?.name],
                [
                  'Allotted Room(s)',
                  isCancelled
                    ? 'Released'
                    : booking.assignedRoomNumbers?.join(', ') || 'Assigned at Desk',
                ],
                ['Check-in (12:00 PM)', formatDate(booking.checkIn)],
                ['Check-out (11:00 AM)', formatDate(booking.checkOut)],
                ['Guests / Rooms', `${booking.guests} Guest(s) · ${booking.numberOfRooms} Room(s)`],
                ['Nights', booking.numberOfNights],
                ['Room Subtotal', formatCurrency(booking.subtotal)],
                ['GST (12%)', formatCurrency(booking.taxAmount)],
                ['Total Paid', formatCurrency(booking.amount)],
                ...(isCancelled && booking.refundAmount > 0
                  ? [['Refund Initiated', formatCurrency(booking.refundAmount)]]
                  : []),
                ['Payment Status', booking.paymentStatus],
                ['Booking Status', booking.bookingStatus],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between border-b border-teal-100 pb-2 last:border-0"
                >
                  <span className="text-gray-500">{label}</span>
                  <span className="font-semibold text-teal-900 capitalize">{value}</span>
                </div>
              ))}
            </div>

            <div className="text-left mb-8 p-6 bg-gray-50 rounded-2xl text-sm">
              <h2 className="font-display font-semibold text-teal-900 mb-1">{hotelInfo.name}</h2>
              <p className="text-gray-600 mb-2">
                {hotelInfo.addressLine1}, {hotelInfo.addressLine2}
              </p>
              <div className="flex flex-wrap gap-4">
                <a href={getTelLink()} className="text-teal-700 font-medium hover:text-gold-600">
                  {hotelInfo.phone}
                </a>
                <a
                  href={getDirectionsLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-700 font-medium hover:underline no-print"
                >
                  Google Maps Directions →
                </a>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 no-print">
              <button onClick={handlePrint} className="btn-secondary text-sm">
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
              <button onClick={handleDownload} className="btn-secondary text-sm">
                <Download className="w-4 h-4" /> Download
              </button>
              {!isCancelled && (
                <Link
                  to={`/track-booking?ref=${booking.bookingId}`}
                  className="btn-secondary text-sm border-red-700 text-red-700 hover:bg-red-700"
                >
                  Manage / Cancel
                </Link>
              )}
              <Link to="/" className="btn-primary text-sm">
                <Home className="w-4 h-4" /> Return Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default BookingConfirmationPage;
