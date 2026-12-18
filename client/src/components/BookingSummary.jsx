import { formatCurrency, formatDate, calculateNights } from '../utils/helpers';

const BookingSummary = ({ booking, room, searchParams }) => {
  const checkIn = booking?.checkIn || searchParams?.checkIn;
  const checkOut = booking?.checkOut || searchParams?.checkOut;
  const nights = booking?.numberOfNights || calculateNights(checkIn, checkOut);
  const numberOfRooms = booking?.numberOfRooms || searchParams?.numberOfRooms || 1;
  const price = room?.price || 0;
  const subtotal = booking?.subtotal || price * nights * numberOfRooms;
  const taxAmount = booking?.taxAmount || Math.round(subtotal * 0.12);
  const amount = booking?.amount || subtotal + taxAmount;

  return (
    <div className="card-premium p-6 sticky top-24 border border-teal-900/10">
      <h3 className="font-display font-semibold text-xl text-teal-900 mb-6">Booking Summary</h3>

      {room && (
        <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100">
          <img
            src={room.images?.[0]}
            alt={room.name}
            className="w-20 h-20 rounded-xl object-cover shrink-0"
          />
          <div>
            <h4 className="font-semibold text-teal-900">{room.name}</h4>
            <p className="text-sm text-gray-500">{room.bedType}</p>
            {booking?.assignedRoomNumbers?.length > 0 && (
              <span className="inline-block mt-1 text-xs font-semibold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-md">
                Room(s): {booking.assignedRoomNumbers.join(', ')}
              </span>
            )}
          </div>
        </div>
      )}

      <dl className="space-y-3 text-sm">
        {booking?.bookingId && (
          <div className="flex justify-between">
            <dt className="text-gray-500">Booking ID</dt>
            <dd className="font-mono font-semibold text-teal-900">{booking.bookingId}</dd>
          </div>
        )}
        {checkIn && (
          <div className="flex justify-between">
            <dt className="text-gray-500">Check-in</dt>
            <dd className="font-medium">{formatDate(checkIn)}</dd>
          </div>
        )}
        {checkOut && (
          <div className="flex justify-between">
            <dt className="text-gray-500">Check-out</dt>
            <dd className="font-medium">{formatDate(checkOut)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-gray-500">Nights</dt>
          <dd className="font-medium">{nights}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500">Rooms</dt>
          <dd className="font-medium">{numberOfRooms}</dd>
        </div>
        {room && (
          <div className="flex justify-between">
            <dt className="text-gray-500">Direct Rate</dt>
            <dd className="font-medium">{formatCurrency(price)}/night</dd>
          </div>
        )}
        <div className="flex justify-between pt-3 border-t border-gray-100">
          <dt className="text-gray-500">Subtotal</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500">GST & Taxes (12%)</dt>
          <dd>{formatCurrency(taxAmount)}</dd>
        </div>
        <div className="flex justify-between pt-3 border-t border-gray-200 text-lg">
          <dt className="font-display font-semibold text-teal-900">Total</dt>
          <dd className="font-display font-bold text-gold-600">{formatCurrency(amount)}</dd>
        </div>
      </dl>
    </div>
  );
};

export default BookingSummary;
