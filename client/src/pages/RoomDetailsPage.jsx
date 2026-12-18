import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, BedDouble, Check, ArrowRight, Calendar, Wind, Fan, Maximize2, ShieldCheck } from 'lucide-react';
import SEO from '../components/SEO';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { roomsAPI } from '../services/api';
import {
  calculateNights,
  formatCurrency,
  getMinCheckInDate,
  getMinCheckOutDate,
} from '../utils/helpers';

const RoomDetailsPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);

  const initialIn = searchParams.get('checkIn') || getMinCheckInDate();
  const [checkIn, setCheckIn] = useState(initialIn);
  const [checkOut, setCheckOut] = useState(
    searchParams.get('checkOut') || getMinCheckOutDate(initialIn)
  );
  const [numberOfRooms, setNumberOfRooms] = useState(1);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const params = {};
        if (checkIn) params.checkIn = checkIn;
        if (checkOut) params.checkOut = checkOut;
        const { data } = await roomsAPI.getById(id, params);
        setRoom(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [id, checkIn, checkOut]);

  if (loading) return <LoadingSpinner size="lg" className="min-h-screen pt-28" />;
  if (error) return <div className="pt-28 section-padding"><ErrorMessage message={error} /></div>;
  if (!room) return null;

  const available = room.availableForDates ?? room.available;
  const nights = calculateNights(checkIn, checkOut);
  const subtotal = room.price * Math.max(1, nights) * numberOfRooms;
  const taxAmount = Math.round(subtotal * 0.12);
  const total = subtotal + taxAmount;
  const isAC = room.roomType === 'AC';
  const bookingUrl = `/booking/${room.slug || room._id}?checkIn=${checkIn}&checkOut=${checkOut}&rooms=${numberOfRooms}`;

  return (
    <>
      <SEO
        title={`${room.name} in Rishikesh near AIIMS`}
        description={room.description}
        path={`/rooms/${room.slug || id}`}
        image={room.images?.[0]}
        roomOffer={room}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Rooms', path: '/rooms' },
          { name: room.name, path: `/rooms/${room.slug || id}` },
        ]}
      />

      <section className="pt-28 pb-16 bg-cream min-h-screen">
        <div className="container-custom px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-gray-500 mb-6 flex items-center gap-2">
            <Link to="/" className="hover:text-teal-700">Home</Link>
            <span>/</span>
            <Link to="/rooms" className="hover:text-teal-700">Rooms</Link>
            <span>/</span>
            <span className="text-teal-900 font-medium">{room.name}</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <motion.img
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                src={room.images[activeImage]}
                alt={`${room.name} at Hotel Shiv Ganga Retreat Rishikesh`}
                className="w-full h-80 lg:h-[440px] object-cover rounded-2xl shadow-premium"
              />
              <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
                {room.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`shrink-0 w-24 h-20 rounded-xl overflow-hidden border-2 transition ${
                      activeImage === i ? 'border-gold-500' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-card mt-8">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800">
                    {isAC ? <Wind className="w-3.5 h-3.5" /> : <Fan className="w-3.5 h-3.5" />}
                    {isAC ? 'Air Conditioned' : 'Non AC · Ventilated'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {room.totalRooms} Total Rooms in Property
                  </span>
                </div>

                <h1 className="text-3xl md:text-4xl font-display font-bold text-teal-900 mb-3">
                  {room.name}
                </h1>
                <p className="text-gray-600 leading-relaxed mb-6">{room.description}</p>

                <div className="flex flex-wrap gap-6 mb-6 pb-6 border-b border-gray-100 text-sm text-gray-700">
                  <span className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-teal-700" /> Up to {room.capacity} Guests
                  </span>
                  <span className="flex items-center gap-2">
                    <BedDouble className="w-5 h-5 text-teal-700" /> {room.bedType}
                  </span>
                  {room.roomSize && (
                    <span className="flex items-center gap-2">
                      <Maximize2 className="w-5 h-5 text-teal-700" /> {room.roomSize}
                    </span>
                  )}
                </div>

                <h2 className="font-display font-semibold text-xl text-teal-900 mb-4">
                  In-Room Amenities
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {room.amenities.map((a) => (
                    <span key={a} className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="w-4 h-4 text-gold-600 shrink-0" /> {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="card-premium p-6 sm:p-8 sticky top-24 border border-teal-900/10">
                <div className="flex items-baseline justify-between mb-6 pb-4 border-b border-gray-100">
                  <div>
                    <span className="text-3xl font-bold text-gold-600">
                      {formatCurrency(room.price)}
                    </span>
                    <span className="text-gray-500 text-sm"> / night</span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      available >= numberOfRooms
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {available > 0 ? `${available} Rooms Free` : 'Sold Out'}
                  </span>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-field flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-teal-700" /> Check-in
                      </label>
                      <input
                        type="date"
                        value={checkIn}
                        min={getMinCheckInDate()}
                        onChange={(e) => {
                          setCheckIn(e.target.value);
                          if (checkOut <= e.target.value) {
                            setCheckOut(getMinCheckOutDate(e.target.value));
                          }
                        }}
                        className="input-field text-sm"
                      />
                    </div>
                    <div>
                      <label className="label-field flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-teal-700" /> Check-out
                      </label>
                      <input
                        type="date"
                        value={checkOut}
                        min={getMinCheckOutDate(checkIn)}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="input-field text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label-field">Number of Rooms</label>
                    <select
                      value={numberOfRooms}
                      onChange={(e) => setNumberOfRooms(Number(e.target.value))}
                      className="input-field text-sm"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} {room.name}{n > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-teal-50/60 rounded-xl p-4 space-y-2 text-sm mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>
                      {formatCurrency(room.price)} × {Math.max(1, nights)} night(s) × {numberOfRooms} room(s)
                    </span>
                    <span className="font-medium text-teal-900">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>GST (12%)</span>
                    <span className="font-medium text-teal-900">{formatCurrency(taxAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-teal-100 text-base font-bold text-teal-900">
                    <span>Total Payable</span>
                    <span className="text-gold-600">{formatCurrency(total)}</span>
                  </div>
                </div>

                {available >= numberOfRooms && nights > 0 ? (
                  <Link to={bookingUrl} className="btn-primary w-full py-3.5 text-base">
                    Reserve & Pay Online <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link to="/rooms" className="btn-secondary w-full py-3.5 text-center">
                    Check Other Room Type
                  </Link>
                )}

                <p className="text-xs text-gray-500 mt-4 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Instant room number allotment · Zero double-booking
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default RoomDetailsPage;
