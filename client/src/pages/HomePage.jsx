import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  CreditCard,
  BadgePercent,
  UtensilsCrossed,
  Car,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import SEO from '../components/SEO';
import Hero from '../components/Hero';
import RoomShowcase from '../components/RoomShowcase';
import AboutHotel from '../components/AboutHotel';
import Amenities from '../components/Amenities';
import LocalGuide from '../components/LocalGuide';
import Gallery from '../components/Gallery';
import FAQSection from '../components/FAQSection';
import Location from '../components/Location';
import ContactInfo from '../components/ContactInfo';
import { faqs } from '../data/hotelInfo';

const perks = [
  { icon: BadgePercent, title: 'Lowest Direct Tariff', desc: 'Save vs third-party OTA markups' },
  { icon: ShieldCheck, title: 'Guaranteed Room Number', desc: 'Zero double-booking channel sync' },
  { icon: CreditCard, title: 'UPI & Cards Accepted', desc: 'Encrypted Razorpay checkout' },
  { icon: Clock, title: '48-Hr Free Cancellation', desc: 'Flexible plans for your trip' },
];

const HomePage = () => (
  <>
    <SEO
      title="AC & Non AC Hotel near AIIMS Rishikesh"
      description="Book AC and Non AC rooms directly at Hotel Shiv Ganga Retreat on AIIMS Road, Rishikesh. Instant room allotment, best direct rates, on-site restaurant, Wi-Fi & parking."
      path="/"
      faqs={faqs}
      breadcrumbs={[{ name: 'Home', path: '/' }]}
    />

    <Hero />

    {/* Floating Resort Highlights & Direct Booking Perks */}
    <section className="bg-ivory py-12 border-b border-gold-200/60">
      <div className="container-custom px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {perks.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-center gap-3.5 p-4 rounded-2xl bg-cream border border-gold-200/70 shadow-sm"
            >
              <div className="w-11 h-11 rounded-xl bg-gold-gradient flex items-center justify-center shrink-0 shadow-glow">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-sm text-teal-900">{title}</p>
                <p className="text-xs text-stone-600">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Bento Resort Highlights */}
        <div className="grid lg:grid-cols-12 gap-5">
          <Link
            to="/rooms/ac-room"
            className="lg:col-span-6 group relative rounded-3xl overflow-hidden h-72 sm:h-80 shadow-card"
          >
            <img
              src="/images/hotel/room-premium-collage.jpg"
              alt="AC Room interior and amenities"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-teal-950/90 via-teal-950/30 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-widest text-gold-300 font-bold mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> Most Popular Stay
                </span>
                <h3 className="text-2xl font-display font-bold">Climate-Controlled AC Rooms</h3>
                <p className="text-xs text-white/80 mt-1">Split AC · LED TV · 24x7 Hot Water · Free Wi-Fi</p>
              </div>
              <span className="w-10 h-10 rounded-full bg-gold-gradient flex items-center justify-center shrink-0 group-hover:scale-110 transition">
                <ArrowUpRight className="w-5 h-5 text-white" />
              </span>
            </div>
          </Link>

          <Link
            to="/gallery"
            className="lg:col-span-3 group relative rounded-3xl overflow-hidden h-72 sm:h-80 shadow-card"
          >
            <img
              src="/images/hotel/facilities-restaurant.jpg"
              alt="In-house restaurant dining area"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-teal-950/90 via-teal-950/25 to-transparent" />
            <div className="absolute bottom-6 left-5 right-5 text-white">
              <UtensilsCrossed className="w-5 h-5 text-gold-300 mb-2" />
              <h3 className="text-xl font-display font-bold">In-House Dining</h3>
              <p className="text-xs text-white/80 mt-1">Fresh North Indian meals & room service</p>
            </div>
          </Link>

          <Link
            to="/rooms/non-ac-room"
            className="lg:col-span-3 group relative rounded-3xl overflow-hidden h-72 sm:h-80 shadow-card"
          >
            <img
              src="/images/hotel/room-standard.jpg"
              alt="Non AC Room comfortable stay"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-teal-950/90 via-teal-950/25 to-transparent" />
            <div className="absolute bottom-6 left-5 right-5 text-white">
              <Car className="w-5 h-5 text-gold-300 mb-2" />
              <h3 className="text-xl font-display font-bold">Value Non AC & Parking</h3>
              <p className="text-xs text-white/80 mt-1">Airy stays from ₹1,299 with free car parking</p>
            </div>
          </Link>
        </div>
      </div>
    </section>

    <RoomShowcase />
    <AboutHotel />
    <Amenities />
    <LocalGuide />

    <section className="section-padding bg-ivory">
      <div className="container-custom">
        <div className="text-center mb-12">
          <span className="section-eyebrow">
            <span className="w-6 h-px bg-gold-500" />
            Photo Gallery
            <span className="w-6 h-px bg-gold-500" />
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-teal-900 mt-3">
            Inside Hotel Shiv Ganga Retreat
          </h2>
        </div>
        <Gallery limit={6} showFilters={false} />
        <div className="text-center mt-10">
          <Link to="/gallery" className="btn-secondary">
            View Full Gallery
          </Link>
        </div>
      </div>
    </section>

    <FAQSection />
    <Location />

    <section className="section-padding bg-sanctuary-dark text-white text-center border-t border-gold-400/25">
      <div className="container-custom">
        <span className="inline-flex items-center gap-2 text-gold-300 font-bold text-xs tracking-[0.22em] uppercase mb-3">
          <span className="w-6 h-px bg-gold-400" /> Direct Reservation <span className="w-6 h-px bg-gold-400" />
        </span>
        <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
          Ready to Reserve Your Room in Rishikesh?
        </h2>
        <p className="text-teal-100/80 mb-8 max-w-xl mx-auto">
          Book your AC or Non AC room directly online in under 2 minutes with instant confirmation,
          or call our 24/7 front desk.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
          <Link to="/booking" className="btn-primary px-8 py-4 text-base">
            Book Online Now
          </Link>
        </div>
        <ContactInfo variant="cta" theme="dark" className="justify-center" />
      </div>
    </section>
  </>
);

export default HomePage;
