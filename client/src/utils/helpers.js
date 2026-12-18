export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-IN', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

export const formatShortDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00Z`);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  });
};

export const getLocalDateString = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getMinCheckInDate = () => getLocalDateString(new Date());

export const getMinCheckOutDate = (checkIn) => {
  if (!checkIn) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return getLocalDateString(tomorrow);
  }
  const [y, m, d] = checkIn.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + 1));
  return date.toISOString().split('T')[0];
};

export const calculateNights = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(`${String(checkIn).slice(0, 10)}T00:00:00Z`);
  const end = new Date(`${String(checkOut).slice(0, 10)}T00:00:00Z`);
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
};

export const CHANNEL_META = {
  direct: { label: 'Direct Website', badge: 'bg-teal-100 text-teal-800', cell: 'bg-teal-700 text-white' },
  booking_com: { label: 'Booking.com', badge: 'bg-blue-100 text-blue-800', cell: 'bg-blue-600 text-white' },
  makemytrip: { label: 'MakeMyTrip', badge: 'bg-red-100 text-red-800', cell: 'bg-red-600 text-white' },
  goibibo: { label: 'Goibibo', badge: 'bg-orange-100 text-orange-800', cell: 'bg-orange-500 text-white' },
  agoda: { label: 'Agoda', badge: 'bg-purple-100 text-purple-800', cell: 'bg-purple-600 text-white' },
  airbnb: { label: 'Airbnb', badge: 'bg-rose-100 text-rose-800', cell: 'bg-rose-500 text-white' },
  expedia: { label: 'Expedia', badge: 'bg-amber-100 text-amber-800', cell: 'bg-amber-600 text-white' },
  walk_in: { label: 'Walk-In', badge: 'bg-emerald-100 text-emerald-800', cell: 'bg-emerald-600 text-white' },
  phone: { label: 'Phone / WhatsApp', badge: 'bg-cyan-100 text-cyan-800', cell: 'bg-cyan-600 text-white' },
  other_ota: { label: 'Other OTA', badge: 'bg-indigo-100 text-indigo-800', cell: 'bg-indigo-600 text-white' },
  maintenance: { label: 'Maintenance', badge: 'bg-gray-200 text-gray-800', cell: 'bg-gray-500 text-white' },
};

export const getChannelMeta = (slug) =>
  CHANNEL_META[slug] || {
    label: slug || 'Unknown',
    badge: 'bg-gray-100 text-gray-700',
    cell: 'bg-gray-700 text-white',
  };

export const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
