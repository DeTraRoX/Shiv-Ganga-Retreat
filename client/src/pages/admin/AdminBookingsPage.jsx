import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { bookingsAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate, getChannelMeta } from '../../utils/helpers';

const AdminBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [channelFilter, setChannelFilter] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (channelFilter) params.channel = channelFilter;
      const { data } = await bookingsAPI.getAll(params);
      setBookings(data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter, channelFilter]);

  const updateStatus = async (id, bookingStatus) => {
    await bookingsAPI.updateStatus(id, { bookingStatus });
    fetchBookings();
  };

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-teal-900 mb-6">
        Unified Bookings (Direct & OTAs)
      </h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchBookings()}
            placeholder="Search ID, guest, phone, or room #..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="input-field w-auto"
        >
          <option value="">All Channels</option>
          <option value="direct">Direct Website</option>
          <option value="booking_com">Booking.com</option>
          <option value="makemytrip">MakeMyTrip</option>
          <option value="goibibo">Goibibo</option>
          <option value="agoda">Agoda</option>
          <option value="airbnb">Airbnb</option>
          <option value="expedia">Expedia</option>
          <option value="walk_in">Walk-In</option>
          <option value="phone">Phone</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="checked_in">Checked In</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button onClick={fetchBookings} className="btn-primary text-sm">
          Search
        </button>
      </div>

      {loading ? (
        <LoadingSpinner size="lg" className="py-20" />
      ) : (
        <div className="bg-white rounded-2xl shadow-card overflow-x-auto border border-gray-100">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">Booking ID</th>
                <th className="px-4 py-3 text-left">Channel</th>
                <th className="px-4 py-3 text-left">Guest</th>
                <th className="px-4 py-3 text-left">Room & Units</th>
                <th className="px-4 py-3 text-left">Dates</th>
                <th className="px-4 py-3 text-left">Amount</th>
                <th className="px-4 py-3 text-left">Payment</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const meta = getChannelMeta(b.sourceChannel);
                return (
                  <tr key={b._id} className="border-t border-gray-50">
                    <td className="px-4 py-3 font-mono text-xs">
                      <div>{b.bookingId}</div>
                      {b.externalBookingId && (
                        <div className="text-[11px] text-gray-400">OTA: {b.externalBookingId}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${meta.badge}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-teal-900">{b.guestName}</div>
                      <div className="text-gray-400 text-xs">{b.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{b.room?.name}</div>
                      <div className="text-xs font-semibold text-teal-700">
                        {b.assignedRoomNumbers?.length > 0
                          ? `Room #${b.assignedRoomNumbers.join(', #')}`
                          : b.conflictStatus === 'overbooking_alert'
                            ? 'CONFLICT ALERT'
                            : 'Unassigned'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      {formatDate(b.checkIn)} — {formatDate(b.checkOut)}
                    </td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(b.amount)}</td>
                    <td className="px-4 py-3 capitalize text-xs">{b.paymentStatus}</td>
                    <td className="px-4 py-3 capitalize text-xs">{b.bookingStatus}</td>
                    <td className="px-4 py-3">
                      <select
                        value={b.bookingStatus}
                        onChange={(e) => updateStatus(b._id, e.target.value)}
                        className="text-xs border rounded-lg px-2 py-1"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="checked_in">Checked In</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminBookingsPage;
