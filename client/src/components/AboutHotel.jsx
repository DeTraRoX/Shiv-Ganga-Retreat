import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { hotelInfo } from '../data/hotelInfo';

const AboutHotel = () => (
  <section className="section-padding bg-ivory">
    <div className="container-custom">
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="p-2.5 rounded-[2rem] bg-gradient-to-br from-gold-300 via-copper-100 to-teal-200 shadow-premium">
            <img
              src="/images/hotel/interior-reception.jpg"
              alt="Hotel Shiv Ganga Retreat reception and lobby"
              className="rounded-3xl w-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="absolute -bottom-6 -right-4 sm:-right-6 w-44 h-44 hidden md:block">
            <img
              src="/images/hotel/exterior-building.jpg"
              alt="Hotel Shiv Ganga Retreat building facade"
              className="rounded-2xl shadow-premium w-full h-full object-cover border-4 border-ivory ring-2 ring-gold-400/60"
              loading="lazy"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <span className="section-eyebrow">
            <span className="w-6 h-px bg-gold-500" /> Our Sanctuary
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-teal-900 mt-3 mb-5">
            Warm Hospitality Near the Sacred Ganga
          </h2>
          <p className="text-stone-600 leading-relaxed mb-4">{hotelInfo.description}</p>
          <p className="text-stone-600 leading-relaxed mb-7 border-l-4 border-gold-400 pl-4 italic bg-gold-50/50 py-3 rounded-r-xl">
            Designed around serenity, cleanliness, and effortless connectivity — with 12 split-AC
            rooms, 10 airy Non-AC rooms, an in-house family restaurant, and 24/7 front desk care.
          </p>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8">
            <div className="p-4 bg-teal-50 border border-teal-200 rounded-2xl">
              <span className="text-2xl font-display font-bold text-teal-900 block">22</span>
              <p className="text-xs text-teal-700 font-medium mt-0.5">AC & Non AC Rooms</p>
            </div>
            <div className="p-4 bg-gold-50 border border-gold-200 rounded-2xl">
              <span className="text-2xl font-display font-bold text-gold-700 block">3 Min</span>
              <p className="text-xs text-gold-800 font-medium mt-0.5">To AIIMS Rishikesh</p>
            </div>
            <div className="p-4 bg-copper-50 border border-copper-100 rounded-2xl">
              <span className="text-2xl font-display font-bold text-copper-600 block">24/7</span>
              <p className="text-xs text-copper-600 font-medium mt-0.5">Front Desk Care</p>
            </div>
          </div>

          <Link to="/about" className="btn-primary">
            Explore Our Story
          </Link>
        </motion.div>
      </div>
    </div>
  </section>
);

export default AboutHotel;
