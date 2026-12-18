import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Wind, Fan, ShieldCheck } from 'lucide-react';
import { roomsAPI } from '../services/api';
import { useBooking } from '../context/BookingContext';
import { formatCurrency } from '../utils/helpers';
import RoomCard from './RoomCard';
import LoadingSpinner from './LoadingSpinner';

const RoomShowcase = () => {
  const { searchParams } = useBooking();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = {};
    if (searchParams.checkIn && searchParams.checkOut) {
      params.checkIn = searchParams.checkIn;
      params.checkOut = searchParams.checkOut;
    }
    roomsAPI
      .getAll(params)
      .then(({ data }) => setRooms(data.data || []))
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, [searchParams.checkIn, searchParams.checkOut]);

  const acRoom = rooms.find((r) => r.roomType === 'AC');
  const nonAcRoom = rooms.find((r) => r.roomType === 'NON_AC');

  return (
    <section className="section-padding bg-sand/60 bg-sunset-mesh">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="section-eyebrow">
            <span className="w-6 h-px bg-gold-500" />
            Two Signature Room Categories
            <span className="w-6 h-px bg-gold-500" />
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-teal-900 mt-3 mb-3">
            Choose Your Comfort: AC & Non AC Rooms
          </h2>
          <p className="text-stone-600">
            Every room is synced in real time across our direct booking engine and partner OTAs so
            your allotted room number is guaranteed upon confirmation.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : (
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-14">
            {rooms.map((room, i) => (
              <RoomCard
                key={room._id}
                room={room}
                checkIn={searchParams.checkIn}
                checkOut={searchParams.checkOut}
                index={i}
              />
            ))}
          </div>
        )}

        {acRoom && nonAcRoom && (
          <div className="max-w-5xl mx-auto bg-ivory rounded-3xl shadow-card border border-gold-200/70 overflow-hidden">
            <div className="bg-teal-gradient text-white px-6 py-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-semibold text-lg">
                AC Room vs Non AC Room — Direct Tariff Comparison
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs text-gold-200 font-semibold">
                <ShieldCheck className="w-4 h-4 text-gold-300" /> Lowest Direct Rates · 0% OTA Markup
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-sand/70 text-teal-900">
                  <tr>
                    <th className="px-6 py-3.5 text-left font-bold">Feature</th>
                    <th className="px-6 py-3.5 text-left font-bold">
                      <span className="inline-flex items-center gap-1.5">
                        <Wind className="w-4 h-4 text-teal-700" /> AC Room
                      </span>
                    </th>
                    <th className="px-6 py-3.5 text-left font-bold">
                      <span className="inline-flex items-center gap-1.5">
                        <Fan className="w-4 h-4 text-gold-600" /> Non AC Room
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  <tr>
                    <td className="px-6 py-3.5 font-medium text-stone-700">Direct Tariff / Night</td>
                    <td className="px-6 py-3.5 font-bold text-teal-900">{formatCurrency(acRoom.price)}</td>
                    <td className="px-6 py-3.5 font-bold text-teal-900">{formatCurrency(nonAcRoom.price)}</td>
                  </tr>
                  <tr className="bg-cream/50">
                    <td className="px-6 py-3.5 font-medium text-stone-700">Climate Control</td>
                    <td className="px-6 py-3.5 text-teal-800 font-medium">Split Air Conditioning</td>
                    <td className="px-6 py-3.5 text-stone-600">High-Speed Ceiling Fan & Ventilation</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-3.5 font-medium text-stone-700">Total Rooms</td>
                    <td className="px-6 py-3.5 text-stone-700">{acRoom.totalRooms} Rooms</td>
                    <td className="px-6 py-3.5 text-stone-700">{nonAcRoom.totalRooms} Rooms</td>
                  </tr>
                  <tr className="bg-cream/50">
                    <td className="px-6 py-3.5 font-medium text-stone-700">Wi-Fi, TV & 24x7 Hot Water</td>
                    <td className="px-6 py-3.5 text-jade-600 font-semibold">
                      <span className="inline-flex items-center gap-1"><Check className="w-4 h-4" /> Included</span>
                    </td>
                    <td className="px-6 py-3.5 text-jade-600 font-semibold">
                      <span className="inline-flex items-center gap-1"><Check className="w-4 h-4" /> Included</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-3.5 font-medium text-stone-700">Reserve Online</td>
                    <td className="px-6 py-3.5">
                      <Link to="/booking/ac-room" className="text-gold-600 font-bold hover:text-teal-900">
                        Book AC Room →
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">
                      <Link to="/booking/non-ac-room" className="text-gold-600 font-bold hover:text-teal-900">
                        Book Non AC Room →
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default RoomShowcase;
