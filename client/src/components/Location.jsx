import { motion } from 'framer-motion';
import { MapPin, Navigation } from 'lucide-react';
import {
  hotelInfo,
  getDirectionsLink,
  getMapsEmbedUrl,
} from '../data/hotelInfo';
import ContactInfo from './ContactInfo';

const Location = () => (
  <section id="location" className="section-padding bg-ivory">
    <div className="container-custom">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <span className="section-eyebrow">
          <span className="w-6 h-px bg-gold-500" />
          Find Us
          <span className="w-6 h-px bg-gold-500" />
        </span>
        <h2 className="text-3xl md:text-4xl font-display font-bold text-teal-900 mt-3">
          Our Location in Rishikesh
        </h2>
        <p className="text-stone-600 mt-3 max-w-2xl mx-auto">
          Hotel Shiv Ganga Retreat is situated on AIIMS Road, Virpur Khurd Pashulok — peaceful,
          accessible accommodation in Rishikesh, Uttarakhand.
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-6"
        >
          <div className="card-premium p-6 border border-gold-200/70 bg-white">
            <div className="w-11 h-11 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center mb-3">
              <MapPin className="w-6 h-6 text-gold-600" />
            </div>
            <h3 className="font-display font-bold text-lg text-teal-900 mb-2">{hotelInfo.name}</h3>
            <p className="text-stone-600 text-sm leading-relaxed">
              {hotelInfo.addressLine1}
              <br />
              {hotelInfo.addressLine2}
            </p>
          </div>

          <ContactInfo variant="cta" className="flex-col sm:flex-row" />

          <a
            href={getDirectionsLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary w-full text-center"
          >
            <Navigation className="w-4 h-4" /> Open in Google Maps
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="lg:col-span-2 rounded-2xl overflow-hidden shadow-premium border-2 border-gold-300/50 h-[400px] lg:h-auto min-h-[400px]"
        >
          <iframe
            title="Hotel Shiv Ganga Retreat location on AIIMS Road, Rishikesh"
            src={getMapsEmbedUrl()}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </motion.div>
      </div>
    </div>
  </section>
);

export default Location;
