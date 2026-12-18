import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Phone, Sparkles } from 'lucide-react';
import { hotelInfo, getTelLink } from '../data/hotelInfo';
import Logo from './Logo';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/rooms', label: 'Rooms' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/track-booking', label: 'My Booking' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';
  const solidHeader = !isHome || scrolled;

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        solidHeader
          ? 'bg-ivory/95 backdrop-blur-xl shadow-md border-b border-gold-200/40 py-2.5'
          : 'bg-gradient-to-b from-teal-950/85 via-teal-950/45 to-transparent py-4'
      }`}
    >
      <nav className="container-custom px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Logo size="md" className="ring-2 ring-gold-400/60 shadow-glow" />
          <Link to="/" className="hidden sm:block">
            <span
              className={`font-display font-bold text-lg leading-tight block ${
                solidHeader ? 'text-teal-900' : 'text-white'
              }`}
            >
              {hotelInfo.shortName}
            </span>
            <span
              className={`text-[10px] tracking-[0.2em] uppercase font-semibold block ${
                solidHeader ? 'text-gold-600' : 'text-gold-300'
              }`}
            >
              Rishikesh · Sanctuary
            </span>
          </Link>
        </div>

        <div
          className={`hidden lg:flex items-center gap-1 rounded-full px-2 py-1.5 transition ${
            solidHeader
              ? 'bg-sand/70 border border-gold-200/50'
              : 'bg-white/10 backdrop-blur-md border border-white/15'
          }`}
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gold-gradient text-white shadow-sm'
                    : solidHeader
                      ? 'text-teal-900 hover:text-gold-600'
                      : 'text-white/90 hover:text-gold-200'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <a
            href={getTelLink()}
            className={`hidden xl:flex items-center gap-1.5 text-sm font-semibold transition-colors ${
              solidHeader ? 'text-teal-900 hover:text-gold-600' : 'text-white/95 hover:text-gold-300'
            }`}
          >
            <Phone className="w-4 h-4 text-gold-400" /> {hotelInfo.phone}
          </a>
          <Link to="/booking" className="btn-primary text-sm py-2.5 px-5">
            <Sparkles className="w-4 h-4" /> Book Direct
          </Link>
        </div>

        <button
          className={`lg:hidden p-2 rounded-xl ${
            solidHeader ? 'text-teal-900 bg-sand/70' : 'text-white bg-white/10 backdrop-blur-md'
          }`}
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-ivory border-t border-gold-200/50 shadow-xl"
          >
            <div className="container-custom py-4 px-4 flex flex-col gap-1.5">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-3 rounded-xl text-teal-900 font-medium hover:bg-sand transition"
                >
                  {link.label}
                </Link>
              ))}
              <a
                href={getTelLink()}
                className="flex items-center gap-2 px-4 py-3 text-gold-700 font-semibold"
              >
                <Phone className="w-4 h-4" /> {hotelInfo.phone}
              </a>
              <Link to="/booking" className="btn-primary mx-2 mt-2 text-center">
                Book Direct & Save
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
