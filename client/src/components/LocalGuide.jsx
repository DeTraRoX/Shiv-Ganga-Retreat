import { motion } from 'framer-motion';
import { MapPin, Clock, Compass } from 'lucide-react';
import { nearbyLandmarks } from '../data/hotelInfo';

const categoryStyles = {
  'Medical & Transit': 'bg-teal-100 text-teal-900',
  Railway: 'bg-indigo-100 text-indigo-900',
  Spiritual: 'bg-gold-100 text-gold-800',
  'Yoga & Ashrams': 'bg-jade-50 text-jade-600',
  Adventure: 'bg-copper-100 text-copper-600',
  Airport: 'bg-amber-100 text-amber-900',
};

const LocalGuide = () => (
  <section className="section-padding bg-cream">
    <div className="container-custom">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="section-eyebrow">
          <span className="w-6 h-px bg-gold-500" />
          Prime AIIMS Road Connectivity
          <span className="w-6 h-px bg-gold-500" />
        </span>
        <h2 className="text-3xl md:text-4xl font-display font-bold text-teal-900 mt-3 mb-3">
          Explore Rishikesh From Our Doorstep
        </h2>
        <p className="text-stone-600">
          Conveniently situated at Virpur Khurd Pashulok on AIIMS Road with quick access to medical
          centers, sacred ghats, yoga ashrams, and Dehradun Airport.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {nearbyLandmarks.map((place, index) => (
          <motion.div
            key={place.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05 }}
            className="rounded-3xl border border-gold-200/70 bg-ivory p-6 shadow-card hover:shadow-premium hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                  categoryStyles[place.category] || 'bg-teal-100 text-teal-900'
                }`}
              >
                {place.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-gold-600">
                <Clock className="w-3.5 h-3.5" /> {place.time}
              </span>
            </div>
            <h3 className="font-display font-bold text-lg text-teal-900 mb-1 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gold-500 shrink-0" />
              {place.name}
            </h3>
            <p className="text-xs font-bold text-teal-600 mb-2.5 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> {place.distance} away
            </p>
            <p className="text-sm text-stone-600 leading-relaxed">{place.detail}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default LocalGuide;
