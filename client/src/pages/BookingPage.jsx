import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wind, Fan, CheckCircle, ShieldCheck } from 'lucide-react';
import SEO from '../components/SEO';
import BookingSummary from '../components/BookingSummary';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { roomsAPI, bookingsAPI, saveBookingAccessToken } from '../services/api';
import { useBooking } from '../context/BookingContext';
import { formatCurrency, getMinCheckInDate, getMinCheckOutDate } from '../utils/helpers';
import ContactInfo from '../components/ContactInfo';
import { hotelInfo } from '../data/hotelInfo';

const guestSchema = z.object({
  guestName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(10, 'Valid 10-digit phone number is required'),
  guests: z.coerce.number().min(1),
  numberOfRooms: z.coerce.number().min(1),
  checkIn: z.string().min(1, 'Check-in is required'),
  checkOut: z.string().min(1, 'Check-out is required'),
  specialRequests: z.string().optional(),
});

const BookingPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { searchParams: ctxSearch, updateSearch, setCurrentBooking } = useBooking();

  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(id || '');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const defaultIn = searchParams.get('checkIn') || ctxSearch.checkIn || getMinCheckInDate();
  const defaultOut =
    searchParams.get('checkOut') || ctxSearch.checkOut || getMinCheckOutDate(defaultIn);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      checkIn: defaultIn,
      checkOut: defaultOut,
      guests: Number(searchParams.get('guests')) || ctxSearch.guests || 2,
      numberOfRooms: Number(searchParams.get('rooms')) || ctxSearch.numberOfRooms || 1,
      specialRequests: '',
    },
  });

  const formValues = watch();

  useEffect(() => {
    if (id) setSelectedRoomId(id);
  }, [id]);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const params = {};
        if (formValues.checkIn) params.checkIn = formValues.checkIn;
        if (formValues.checkOut) params.checkOut = formValues.checkOut;
        const { data } = await roomsAPI.getAll(params);
        const list = data.data || [];
        setRooms(list);

        if (!selectedRoomId && list.length > 0) {
          setSelectedRoomId(list[0]._id);
        } else if (selectedRoomId && list.length > 0) {
          const match = list.find(
            (r) => r._id === selectedRoomId || r.slug === selectedRoomId
          );
          if (match) setSelectedRoomId(match._id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, [formValues.checkIn, formValues.checkOut]);

  const activeRoom =
    rooms.find((r) => r._id === selectedRoomId || r.slug === selectedRoomId) || rooms[0] || null;

  const onSubmit = async (data) => {
    if (!activeRoom) {
      setError('Please select a room type (AC or Non AC)');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const { data: res } = await bookingsAPI.create({
        ...data,
        roomId: activeRoom._id,
      });
      if (res.accessToken) {
        saveBookingAccessToken(res.data._id, res.accessToken);
      }
      setCurrentBooking(res.data);
      updateSearch({
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        guests: data.guests,
        numberOfRooms: data.numberOfRooms,
      });
      navigate(`/payment?bookingId=${res.data._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-screen pt-28" />;

  return (
    <>
      <SEO
        title="Book Your Stay Direct"
        description="Reserve AC or Non AC rooms directly at Hotel Shiv Ganga Retreat, Rishikesh with instant room allotment and secure Razorpay payment."
        path="/booking"
      />
      <section className="pt-28 pb-8 bg-teal-gradient text-white">
        <div className="container-custom px-4 sm:px-6 lg:px-8 pt-6 pb-8">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            Direct Hotel Reservation
          </h1>
          <p className="text-white/80 text-sm sm:text-base">
            Select your room category (AC or Non AC), enter guest details, and lock your room
            instantly.
          </p>
        </div>
      </section>

      <section className="section-padding bg-cream pt-10">
        <div className="container-custom">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="card-premium p-6 sm:p-8">
                <h2 className="text-xl font-display font-bold text-teal-900 mb-4">
                  1. Select Room Category (2 Options)
                </h2>
                {rooms.length === 0 ? (
                  <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                    <p className="font-semibold mb-1">No rooms could be loaded from the server.</p>
                    <p className="text-xs text-amber-800">
                      {error || 'Please ensure the booking backend is running and seeded, then refresh this page.'}
                    </p>
                  </div>
                ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {rooms.map((r) => {
                    const isSelected = activeRoom?._id === r._id;
                    const avail = r.availableForDates ?? r.available;
                    const isAC = r.roomType === 'AC';
                    return (
                      <button
                        type="button"
                        key={r._id}
                        onClick={() => setSelectedRoomId(r._id)}
                        className={`text-left p-4 rounded-2xl border-2 transition flex flex-col justify-between ${
                          isSelected
                            ? 'border-gold-500 bg-gold-50/40 shadow-sm'
                            : 'border-gray-200 bg-white hover:border-teal-300'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="inline-flex items-center gap-1.5 font-display font-bold text-teal-900">
                              {isAC ? (
                                <Wind className="w-4 h-4 text-teal-700" />
                              ) : (
                                <Fan className="w-4 h-4 text-gold-600" />
                              )}
                              {r.name}
                            </span>
                            {isSelected && <CheckCircle className="w-5 h-5 text-gold-600" />}
                          </div>
                          <p className="text-xs text-gray-500 mb-3">
                            {r.bedType} · Max {r.capacity} Guests/room
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                          <span className="font-bold text-gold-700">
                            {formatCurrency(r.price)}
                            <span className="text-xs font-normal text-gray-500">/night</span>
                          </span>
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                              avail > 0
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {avail > 0 ? `${avail} free` : 'Sold Out'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                )}
              </div>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="card-premium p-6 sm:p-8 space-y-6">
                <h2 className="text-xl font-display font-bold text-teal-900">
                  2. Stay Dates & Guest Details
                </h2>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-field">Check-in Date *</label>
                    <input
                      type="date"
                      {...register('checkIn')}
                      min={getMinCheckInDate()}
                      className="input-field"
                      onChange={(e) => {
                        setValue('checkIn', e.target.value);
                        if (formValues.checkOut <= e.target.value) {
                          setValue('checkOut', getMinCheckOutDate(e.target.value));
                        }
                      }}
                    />
                    {errors.checkIn && (
                      <p className="text-red-500 text-xs mt-1">{errors.checkIn.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="label-field">Check-out Date *</label>
                    <input
                      type="date"
                      {...register('checkOut')}
                      min={getMinCheckOutDate(formValues.checkIn)}
                      className="input-field"
                    />
                    {errors.checkOut && (
                      <p className="text-red-500 text-xs mt-1">{errors.checkOut.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-field">Full Name *</label>
                    <input
                      {...register('guestName')}
                      className="input-field"
                      placeholder="Primary guest full name"
                    />
                    {errors.guestName && (
                      <p className="text-red-500 text-xs mt-1">{errors.guestName.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="label-field">Email Address *</label>
                    <input
                      {...register('email')}
                      type="email"
                      className="input-field"
                      placeholder="you@example.com"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="label-field">Mobile Number *</label>
                    <input
                      {...register('phone')}
                      className="input-field"
                      placeholder={hotelInfo.phone}
                    />
                    {errors.phone && (
                      <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="label-field">Total Guests *</label>
                    <input
                      {...register('guests')}
                      type="number"
                      min={1}
                      max={20}
                      className="input-field"
                    />
                    {errors.guests && (
                      <p className="text-red-500 text-xs mt-1">{errors.guests.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="label-field">Number of Rooms *</label>
                    <input
                      {...register('numberOfRooms')}
                      type="number"
                      min={1}
                      max={activeRoom?.availableForDates || 12}
                      className="input-field"
                    />
                    {errors.numberOfRooms && (
                      <p className="text-red-500 text-xs mt-1">{errors.numberOfRooms.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="label-field">Special Requests (Optional)</label>
                  <textarea
                    {...register('specialRequests')}
                    rows={3}
                    className="input-field resize-none"
                    placeholder="Early check-in request, ground floor preference, AIIMS visit details..."
                  />
                </div>

                {error && <ErrorMessage message={error} className="p-4" />}

                <button
                  type="submit"
                  disabled={submitting || !activeRoom || (activeRoom.availableForDates ?? activeRoom.available) < 1}
                  className="btn-primary w-full py-4 text-base disabled:opacity-50"
                >
                  {submitting ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    'Lock Room & Proceed to Payment'
                  )}
                </button>

                <p className="text-xs text-gray-500 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Room numbers are held exclusively for 15 minutes during checkout so no one else
                  can book them.
                </p>
              </form>
            </div>

            <div className="space-y-6">
              <BookingSummary room={activeRoom} searchParams={formValues} />
              <div className="card-premium p-6">
                <ContactInfo variant="compact" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default BookingPage;
