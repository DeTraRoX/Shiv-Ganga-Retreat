import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Sparkles, Star, UtensilsCrossed, Wind } from 'lucide-react';
import { hotelInfo } from '../data/hotelInfo';
import BookingSearch from './BookingSearch';

const Hero = () => (
  <section className="relative min-h-screen flex items-center pt-28 pb-16 overflow-hidden">
    <div className="absolute inset-0">
      <img
        src="/images/hotel/hero-exterior.jpg"
        alt="Hotel Shiv Ganga Retreat building exterior near AIIMS Road Rishikesh"
        className="w-full h-full object-cover scale-[1.03]"
        loading="eager"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gold-400/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-teal-500/20 blur-3xl pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-teal-950 via-teal-950/60 to-transparent" />
    </div>

    <div className="relative container-custom px-4 sm:px-6 lg:px-8 w-full">
      <div className="grid lg:grid-cols-12 gap-10 items-center mb-12">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-gold-300/50 text-gold-200 text-xs sm:text-sm font-medium mb-6"
          >
            <MapPin className="w-4 h-4 text-gold-300" />
            <span>AIIMS Road, Virpur Khurd Pashulok · Rishikesh, Uttarakhand</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="text-4xl sm:text-5xl xl:text-6xl font-display font-bold text-white leading-[1.08] mb-4"
          >
            Your Peaceful Retreat{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-200 via-gold-300 to-copper-400 italic font-semibold">
              Near Sacred Rishikesh
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="text-white/85 text-base sm:text-lg mb-7 max-w-2xl leading-relaxed"
          >
            Welcome to <strong className="text-white">{hotelInfo.name}</strong> — spotless{' '}
            <strong className="text-gold-200">AC & Non AC Rooms</strong> just 3 minutes from AIIMS
            Rishikesh and 12 minutes from Triveni Ghat. Book directly for our lowest rate and
            instant room number allotment.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="flex flex-wrap gap-2.5 mb-8 text-xs sm:text-sm text-white"
          >
            <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4 text-gold-300" /> Best Direct Price
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-4 h-4 text-gold-300" /> Instant Room Number
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full">
              <Star className="w-4 h-4 text-gold-300 fill-gold-300" /> Free 48h Cancellation
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap gap-4"
          >
            <Link to="/booking" className="btn-primary px-8 py-4 text-base">
              Book Your Stay Now
            </Link>
            <Link to="/rooms" className="btn-outline-white px-7 py-4 text-base">
              Explore AC & Non AC Rooms
            </Link>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="lg:col-span-5 hidden md:block"
        >
          <div className="relative p-3 rounded-[2rem] bg-white/10 backdrop-blur-xl border border-gold-300/40 shadow-premium">
            <div className="relative rounded-3xl overflow-hidden h-72 xl:h-80">
              <img
                src="/images/hotel/room-deluxe.jpg"
                alt="Comfortable AC Room at Hotel Shiv Ganga Retreat Rishikesh"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-teal-950/85 via-transparent to-transparent" />
              <div className="absolute top-4 right-4 bg-gold-gradient text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-glow">
                Direct Rate From ₹1,299/nt
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-gold-300 font-semibold">
                    2 Room Categories
                  </p>
                  <p className="font-display font-bold text-xl">AC & Non AC Suites</p>
                </div>
                <span className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-xs">
                  <Wind className="w-3.5 h-3.5 text-gold-300" /> 22 Rooms
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-teal-950/75 border border-white/10 text-white">
                <img
                  src="/images/hotel/facilities-restaurant.jpg"
                  alt="In-house restaurant dining"
                  className="w-11 h-11 rounded-xl object-cover shrink-0"
                />
                <div>
                  <p className="text-xs font-bold text-gold-200 flex items-center gap-1">
                    <UtensilsCrossed className="w-3 h-3" /> In-House Dining
                  </p>
                  <p className="text-[11px] text-white/75">Fresh home-style meals</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-teal-950/75 border border-white/10 text-white">
                <img
                  src="/images/hotel/interior-reception.jpg"
                  alt="24/7 reception lobby"
                  className="w-11 h-11 rounded-xl object-cover shrink-0"
                />
                <div>
                  <p className="text-xs font-bold text-gold-200">3 Mins to AIIMS</p>
                  <p className="text-[11px] text-white/75">Parking & 24/7 desk</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
        className="w-full relative"
      >
        <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-gold-400/50 via-copper-400/35 to-teal-400/40 blur-md opacity-80 pointer-events-none" />
        <div className="relative">
          <BookingSearch variant="hero" />
        </div>
      </motion.div>
    </div>
  </section>
);

export default Hero;
