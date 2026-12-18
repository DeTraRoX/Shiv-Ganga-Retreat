import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, Users, BedDouble, Wind } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { getMinCheckInDate, getMinCheckOutDate } from '../utils/helpers';

const BookingSearch = ({ variant = 'default', className = '' }) => {
  const navigate = useNavigate();
  const { searchParams, updateSearch } = useBooking();
  const [local, setLocal] = useState(searchParams);
  const [error, setError] = useState('');

  const isHero = variant === 'hero';

  const handleChange = (field, value) => {
    setLocal((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'checkIn' && prev.checkOut && value >= prev.checkOut) {
        updated.checkOut = getMinCheckOutDate(value);
      }
      return updated;
    });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!local.checkIn || !local.checkOut) {
      setError('Please select check-in and check-out dates');
      return;
    }
    if (local.checkOut <= local.checkIn) {
      setError('Check-out must be after check-in');
      return;
    }
    updateSearch(local);
    const params = new URLSearchParams({
      checkIn: local.checkIn,
      checkOut: local.checkOut,
      guests: String(local.guests),
      rooms: String(local.numberOfRooms),
    });
    if (local.roomType) params.set('roomType', local.roomType);
    navigate(`/rooms?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`${
        isHero
          ? 'bg-white/95 backdrop-blur-md shadow-premium border border-gold-200/40'
          : 'bg-white shadow-card border border-gray-100'
      } rounded-2xl p-4 md:p-6 ${className}`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div>
          <label className="label-field flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-teal-700" /> Check-in
          </label>
          <input
            type="date"
            className="input-field"
            value={local.checkIn}
            min={getMinCheckInDate()}
            onChange={(e) => handleChange('checkIn', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label-field flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-teal-700" /> Check-out
          </label>
          <input
            type="date"
            className="input-field"
            value={local.checkOut}
            min={getMinCheckOutDate(local.checkIn)}
            onChange={(e) => handleChange('checkOut', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label-field flex items-center gap-1.5">
            <Wind className="w-4 h-4 text-teal-700" /> Room Type
          </label>
          <select
            className="input-field"
            value={local.roomType || ''}
            onChange={(e) => handleChange('roomType', e.target.value)}
          >
            <option value="">All (AC & Non AC)</option>
            <option value="AC">AC Room</option>
            <option value="NON_AC">Non AC Room</option>
          </select>
        </div>
        <div>
          <label className="label-field flex items-center gap-1.5">
            <Users className="w-4 h-4 text-teal-700" /> Guests
          </label>
          <select
            className="input-field"
            value={local.guests}
            onChange={(e) => handleChange('guests', Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
              <option key={n} value={n}>
                {n} Guest{n > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-field flex items-center gap-1.5">
            <BedDouble className="w-4 h-4 text-teal-700" /> Rooms
          </label>
          <select
            className="input-field"
            value={local.numberOfRooms}
            onChange={(e) => handleChange('numberOfRooms', Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} Room{n > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-primary w-full py-3.5 text-sm">
            <Search className="w-4 h-4" />
            Check Availability
          </button>
        </div>
      </div>
      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
    </form>
  );
};

export default BookingSearch;
