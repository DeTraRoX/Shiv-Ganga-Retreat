import { Link } from 'react-router-dom';
import { Phone, MapPin, Mail, ShieldCheck, Lock } from 'lucide-react';
import { hotelInfo, getTelLink } from '../data/hotelInfo';
import Logo from './Logo';

const Footer = () => {
  const quickLinks = [
    { to: '/rooms', label: 'All Rooms' },
    { to: '/rooms/ac-room', label: 'AC Room' },
    { to: '/rooms/non-ac-room', label: 'Non AC Room' },
    { to: '/booking', label: 'Book Direct' },
    { to: '/track-booking', label: 'Manage / Cancel Booking' },
    { to: '/gallery', label: 'Photo Gallery' },
    { to: '/about', label: 'About Hotel' },
    { to: '/contact', label: 'Contact & Directions' },
  ];

  const policies = [
    { to: '/privacy-policy', label: 'Privacy Policy' },
    { to: '/terms', label: 'Terms & House Rules' },
    { to: '/cancellation-policy', label: 'Cancellation Policy' },
    { to: '/login', label: 'Hotel Staff / Channel Manager' },
  ];

  return (
    <footer className="bg-sanctuary-dark text-white border-t border-gold-400/25">
      <div className="section-padding pb-10">
        <div className="container-custom grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Logo size="lg" linkTo="/" className="ring-2 ring-gold-400/60 shadow-glow" />
              <div>
                <h3 className="font-display font-bold text-lg text-gold-300 leading-tight">
                  {hotelInfo.name}
                </h3>
                <p className="text-xs text-white/70">Rishikesh · Uttarakhand</p>
              </div>
            </div>
            <p className="text-white/80 text-sm leading-relaxed mb-4">
              Comfortable AC & Non AC accommodation near AIIMS Road, Rishikesh. Direct online
              booking with instant room allotment and zero double-booking guarantee.
            </p>
            <div className="inline-flex items-center gap-2 text-xs bg-white/10 border border-gold-400/30 px-3 py-1.5 rounded-full text-gold-200">
              <ShieldCheck className="w-4 h-4 text-gold-300" />
              Secured by Razorpay Checkout
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-gold-300 mb-4">Explore</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-white/80 hover:text-gold-300 transition text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-gold-300 mb-4">Contact & Location</h4>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-gold-300" />
                <span>
                  {hotelInfo.addressLine1}
                  <br />
                  {hotelInfo.addressLine2}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0 text-gold-300" />
                <a href={getTelLink()} className="hover:text-gold-300">
                  {hotelInfo.phone}
                </a>
              </li>
              {hotelInfo.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 shrink-0 text-gold-300" />
                  <a href={`mailto:${hotelInfo.email}`} className="hover:text-gold-300 break-all">
                    {hotelInfo.email}
                  </a>
                </li>
              )}
              <li className="text-xs text-white/60 pt-1">
                Check-in: {hotelInfo.checkIn} · Check-out: {hotelInfo.checkOut}
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-gold-300 mb-4">Policies & Portal</h4>
            <ul className="space-y-2">
              {policies.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-white/80 hover:text-gold-300 transition text-sm inline-flex items-center gap-1.5"
                  >
                    {link.to === '/login' && <Lock className="w-3.5 h-3.5 text-gold-300" />}
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5">
        <div className="container-custom px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/65">
          <span>
            © {new Date().getFullYear()} {hotelInfo.name}. {hotelInfo.location}. All rights reserved.
          </span>
          <span>Check-in {hotelInfo.checkIn} · Check-out {hotelInfo.checkOut} · GST Compliant</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
