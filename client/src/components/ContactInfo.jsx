import { Phone, MessageCircle, Navigation, MapPin } from 'lucide-react';
import {
  hotelInfo,
  getTelLink,
  getWhatsAppLink,
  getDirectionsLink,
} from '../data/hotelInfo';

const ContactInfo = ({ variant = 'full', theme = 'light', className = '' }) => {
  const secondaryBtnClass =
    theme === 'dark' ? 'btn-outline-white text-sm' : 'btn-secondary text-sm';

  if (variant === 'cta') {
    return (
      <div className={`flex flex-wrap gap-3 ${className}`}>
        <a href={getTelLink()} className="btn-primary text-sm">
          <Phone className="w-4 h-4" />
          Call {hotelInfo.phone}
        </a>
        <a
          href={getWhatsAppLink('Hello, I would like to inquire about Hotel Shiv Ganga Retreat.')}
          target="_blank"
          rel="noopener noreferrer"
          className={secondaryBtnClass}
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp Us
        </a>
        <a
          href={getDirectionsLink()}
          target="_blank"
          rel="noopener noreferrer"
          className={secondaryBtnClass}
        >
          <Navigation className="w-4 h-4" />
          Get Directions
        </a>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`space-y-2 text-sm ${className}`}>
        <p className="font-display font-semibold text-teal-900">{hotelInfo.name}</p>
        <p className="text-stone-600">
          {hotelInfo.addressLine1}
          <br />
          {hotelInfo.addressLine2}
        </p>
        <a href={getTelLink()} className="text-teal-700 hover:text-gold-600 font-medium inline-block">
          {hotelInfo.phone}
        </a>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="card-premium p-6 border border-gold-200/60">
        <MapPin className="w-8 h-8 text-gold-500 mb-3" />
        <h3 className="font-display font-semibold text-teal-900 mb-2">{hotelInfo.name}</h3>
        <p className="text-stone-600">
          {hotelInfo.addressLine1}
          <br />
          {hotelInfo.addressLine2}
        </p>
        <p className="text-stone-500 text-sm mt-2">{hotelInfo.location}</p>
      </div>

      <div className="card-premium p-6 border border-gold-200/60">
        <Phone className="w-8 h-8 text-gold-500 mb-3" />
        <h3 className="font-display font-semibold text-teal-900 mb-2">Phone</h3>
        <a href={getTelLink()} className="text-teal-700 hover:text-gold-600 font-medium text-lg">
          {hotelInfo.phone}
        </a>
      </div>

      <ContactInfo variant="cta" />
    </div>
  );
};

export default ContactInfo;
