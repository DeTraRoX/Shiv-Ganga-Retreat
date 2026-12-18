import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, BedDouble, Check, ArrowRight, Wind, Fan, Maximize2 } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

const RoomCard = ({ room, checkIn, checkOut, index = 0 }) => {
  const available = room.availableForDates ?? room.available;
  const isAvailable = available > 0;
  const isAC = room.roomType === 'AC';
  const roomSlugOrId = room.slug || room._id;
  const query = checkIn && checkOut ? `?checkIn=${checkIn}&checkOut=${checkOut}` : '';
  const hasSavings = room.compareAtPrice && room.compareAtPrice > room.price;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.1 }}
      className="card-premium group flex flex-col justify-between border border-gold-200/70 bg-ivory hover:-translate-y-1.5"
    >
      <div>
        <div className="relative h-72 overflow-hidden">
          <img
            src={room.images?.[0] || '/images/hotel/room-deluxe.jpg'}
            alt={`${room.name} at Hotel Shiv Ganga Retreat Rishikesh`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-teal-950/80 via-teal-950/15 to-transparent" />
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold backdrop-blur-md shadow-sm ${
                isAC
                  ? 'bg-teal-900/90 text-gold-200 border border-gold-300/40'
                  : 'bg-white/95 text-teal-900'
              }`}
            >
              {isAC ? <Wind className="w-3.5 h-3.5" /> : <Fan className="w-3.5 h-3.5 text-gold-600" />}
              {isAC ? 'Split Air Conditioned' : 'Non AC · Ventilated'}
            </span>
          </div>
          <div className="absolute top-4 right-4">
            <span
              className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-sm ${
                isAvailable ? 'bg-jade-500 text-white' : 'bg-red-600 text-white'
              }`}
            >
              {isAvailable ? `${available} of ${room.totalRooms} Free` : 'Sold Out'}
            </span>
          </div>
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-2">
            {hasSavings ? (
              <span className="px-3 py-1 rounded-full bg-gold-gradient text-white text-xs font-bold shadow-glow">
                Save {formatCurrency(room.compareAtPrice - room.price)} Direct
              </span>
            ) : (
              <span />
            )}
            <div className="text-right text-white">
              {hasSavings && (
                <span className="text-xs text-white/75 line-through block">
                  {formatCurrency(room.compareAtPrice)}
                </span>
              )}
              <span className="text-2xl font-display font-bold text-gold-200">
                {formatCurrency(room.price)}
              </span>
              <span className="text-[11px] text-white/80"> / night</span>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-7">
          <div className="mb-3">
            <h3 className="text-2xl font-display font-bold text-teal-900">{room.name}</h3>
            {room.tagline && <p className="text-xs text-gold-700 font-semibold mt-1">{room.tagline}</p>}
          </div>

          <p className="text-stone-600 text-sm mb-5 leading-relaxed line-clamp-3">
            {room.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-teal-900/80 mb-5 pb-4 border-b border-sand">
            <span className="flex items-center gap-1.5 font-medium">
              <Users className="w-4 h-4 text-gold-600" /> Up to {room.capacity} Guests
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <BedDouble className="w-4 h-4 text-gold-600" /> {room.bedType}
            </span>
            {room.roomSize && (
              <span className="flex items-center gap-1.5 font-medium">
                <Maximize2 className="w-4 h-4 text-gold-600" /> {room.roomSize}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {room.amenities?.slice(0, 4).map((a) => (
              <span
                key={a}
                className="inline-flex items-center gap-1 text-xs bg-sand/80 text-teal-900 font-medium px-3 py-1 rounded-full"
              >
                <Check className="w-3 h-3 text-gold-600" /> {a}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-6 sm:px-7 pb-7 flex gap-3">
        <Link
          to={`/rooms/${roomSlugOrId}${query}`}
          className="btn-secondary flex-1 text-sm py-3 text-center"
        >
          View Room
        </Link>
        <Link
          to={isAvailable ? `/booking/${roomSlugOrId}${query}` : '#'}
          className={`btn-primary flex-1 text-sm py-3 text-center ${
            !isAvailable ? 'opacity-50 pointer-events-none' : ''
          }`}
        >
          Book Now <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.article>
  );
};

export default RoomCard;
