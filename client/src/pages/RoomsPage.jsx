import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Wind, Fan } from 'lucide-react';
import SEO from '../components/SEO';
import BookingSearch from '../components/BookingSearch';
import RoomCard from '../components/RoomCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { roomsAPI } from '../services/api';
import { useBooking } from '../context/BookingContext';
import { faqs } from '../data/hotelInfo';
import { formatCurrency } from '../utils/helpers';

const RoomsPage = () => {
  const [searchParams] = useSearchParams();
  const { updateSearch } = useBooking();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const guests = searchParams.get('guests') || '';
  const roomType = searchParams.get('roomType') || '';

  useEffect(() => {
    if (checkIn && checkOut) {
      updateSearch({
        checkIn,
        checkOut,
        guests: Number(guests) || 2,
        numberOfRooms: Number(searchParams.get('rooms')) || 1,
        roomType,
      });
    }
  }, [checkIn, checkOut, guests, roomType, searchParams, updateSearch]);

  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (checkIn) params.checkIn = checkIn;
        if (checkOut) params.checkOut = checkOut;
        if (guests) params.guests = guests;
        if (roomType) params.roomType = roomType;
        const { data } = await roomsAPI.getAll(params);
        setRooms(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, [checkIn, checkOut, guests, roomType]);

  return (
    <>
      <SEO
        title="AC & Non AC Rooms in Rishikesh"
        description="Book AC and Non AC rooms at Hotel Shiv Ganga Retreat near AIIMS Road, Rishikesh. Live room availability, transparent GST pricing, and instant booking confirmation."
        path="/rooms"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Rooms', path: '/rooms' },
        ]}
        faqs={faqs}
      />
      <section className="pt-28 pb-12 bg-teal-gradient text-white">
        <div className="container-custom px-4 sm:px-6 lg:px-8 pt-6 pb-10">
          <span className="text-gold-300 text-xs sm:text-sm uppercase tracking-widest font-semibold">
            Accommodation in Rishikesh
          </span>
          <h1 className="text-4xl md:text-5xl font-display font-bold mt-2 mb-3">
            AC & Non AC Rooms
          </h1>
          <p className="text-white/85 max-w-2xl">
            We offer two well-maintained room categories — AC Rooms and Non AC Rooms — with live
            channel-synced availability to guarantee zero double-bookings.
          </p>
        </div>
      </section>

      <section className="section-padding bg-cream">
        <div className="container-custom">
          <BookingSearch className="mb-12 -mt-20 relative z-10" />

          {loading && <LoadingSpinner size="lg" className="py-20" />}
          {error && <ErrorMessage message={error} onRetry={() => window.location.reload()} />}
          {!loading && !error && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <p className="text-gray-600 text-sm">
                  Showing <strong className="text-teal-900">{rooms.length}</strong> room category
                  {rooms.length !== 1 ? ' options' : ''}
                  {checkIn && checkOut ? ` for ${checkIn} to ${checkOut}` : ''}
                </p>
                {roomType && (
                  <Link to="/rooms" className="text-sm font-semibold text-teal-700 hover:text-gold-600">
                    Show Both AC & Non AC Rooms
                  </Link>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-16">
                {rooms.map((room, i) => (
                  <RoomCard
                    key={room._id}
                    room={room}
                    checkIn={checkIn}
                    checkOut={checkOut}
                    index={i}
                  />
                ))}
              </div>

              {rooms.length === 2 && (
                <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-card p-6 sm:p-8 border border-teal-900/5">
                  <h2 className="text-2xl font-display font-bold text-teal-900 mb-6 text-center">
                    Comparing Our Two Room Types
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-6">
                    {rooms.map((room) => (
                      <div
                        key={room._id}
                        className="rounded-xl border border-gray-100 p-5 bg-cream/40"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="inline-flex items-center gap-2 font-display font-bold text-lg text-teal-900">
                            {room.roomType === 'AC' ? (
                              <Wind className="w-5 h-5 text-teal-700" />
                            ) : (
                              <Fan className="w-5 h-5 text-gold-600" />
                            )}
                            {room.name}
                          </span>
                          <span className="font-bold text-gold-600">
                            {formatCurrency(room.price)}/nt
                          </span>
                        </div>
                        <ul className="space-y-2 text-sm text-gray-600">
                          {(room.highlights?.length ? room.highlights : room.amenities.slice(0, 4)).map(
                            (h) => (
                              <li key={h} className="flex items-start gap-2">
                                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{h}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default RoomsPage;
