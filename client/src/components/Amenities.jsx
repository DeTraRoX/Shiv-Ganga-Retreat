import { motion } from 'framer-motion';
import { amenities } from '../data/amenities';

const Amenities = ({ showTitle = true }) => (
  <section id="amenities" className="section-padding bg-sanctuary-dark text-white relative overflow-hidden">
    <div className="container-custom relative z-10">
      {showTitle && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="inline-flex items-center gap-2 text-gold-300 font-bold text-xs tracking-[0.22em] uppercase">
            <span className="w-6 h-px bg-gold-400" />
            Curated Comforts
            <span className="w-6 h-px bg-gold-400" />
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-white mt-3">
            Amenities Crafted for Peaceful Stays
          </h2>
          <p className="text-teal-100/80 mt-3 max-w-2xl mx-auto">
            Thoughtful essentials across every AC and Non AC room, paired with on-site dining and
            dependable 24-hour hospitality.
          </p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {amenities.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="rounded-3xl bg-white/[0.07] backdrop-blur-xl border border-gold-300/20 hover:border-gold-300/60 hover:bg-white/[0.12] p-6 text-center group transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-gold-400/25 to-copper-500/25 border border-gold-300/40 flex items-center justify-center group-hover:bg-gold-gradient transition-all duration-300">
                <Icon className="w-7 h-7 text-gold-300 group-hover:text-white transition-colors" />
              </div>
              <h3 className="font-display font-semibold text-lg text-white mb-2">{item.name}</h3>
              <p className="text-sm text-teal-100/75 leading-relaxed">{item.description}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  </section>
);

export default Amenities;
