import { Helmet } from 'react-helmet-async';
import { hotelInfo, seoDefaults, getStructuredAddress } from '../data/hotelInfo';

const SEO = ({
  title,
  description,
  keywords,
  path = '',
  image = '/images/hotel/hero-exterior.jpg',
  type = 'website',
  noindex = false,
  breadcrumbs = [],
  faqs = [],
  roomOffer = null,
}) => {
  const pageTitle = title
    ? `${title} | ${seoDefaults.siteName}`
    : seoDefaults.defaultTitle;
  const pageDescription = description || seoDefaults.defaultDescription;
  const pageKeywords = keywords || seoDefaults.keywords;
  const url = `${hotelInfo.website}${path}`;
  const imageUrl = image?.startsWith('http') ? image : `${hotelInfo.website}${image}`;

  const hotelSchema = {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    '@id': `${hotelInfo.website}/#hotel`,
    name: hotelInfo.name,
    description: hotelInfo.description,
    url: hotelInfo.website,
    telephone: hotelInfo.phone,
    email: hotelInfo.email,
    address: getStructuredAddress(),
    geo: {
      '@type': 'GeoCoordinates',
      latitude: hotelInfo.coordinates.lat,
      longitude: hotelInfo.coordinates.lng,
    },
    hasMap: hotelInfo.directionsUrl,
    image: [
      `${hotelInfo.website}/images/hotel/hero-exterior.jpg`,
      `${hotelInfo.website}/images/hotel/room-deluxe.jpg`,
      `${hotelInfo.website}/images/hotel/room-standard.jpg`,
    ],
    logo: `${hotelInfo.website}${hotelInfo.logo}`,
    priceRange: '₹1,299 - ₹2,499',
    currenciesAccepted: 'INR',
    paymentAccepted: 'UPI, Credit Card, Debit Card, NetBanking, Cash',
    checkinTime: '12:00',
    checkoutTime: '11:00',
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: 'AC Rooms', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Non AC Rooms', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Free Wi-Fi', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Free Parking', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Restaurant', value: true },
      { '@type': 'LocationFeatureSpecification', name: '24-Hour Front Desk', value: true },
    ],
    makesOffer: [
      {
        '@type': 'Offer',
        name: 'AC Room',
        priceCurrency: 'INR',
        price: 1999,
        availability: 'https://schema.org/InStock',
        url: `${hotelInfo.website}/rooms/ac-room`,
      },
      {
        '@type': 'Offer',
        name: 'Non AC Room',
        priceCurrency: 'INR',
        price: 1299,
        availability: 'https://schema.org/InStock',
        url: `${hotelInfo.website}/rooms/non-ac-room`,
      },
    ],
  };

  const graph = [hotelSchema];

  if (breadcrumbs.length > 0) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: `${hotelInfo.website}${crumb.path}`,
      })),
    });
  }

  if (faqs.length > 0) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  if (roomOffer) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'HotelRoom',
      name: roomOffer.name,
      description: roomOffer.description,
      bed: { '@type': 'BedDetails', numberOfBeds: 1, typeOfBed: roomOffer.bedType },
      occupancy: { '@type': 'QuantitativeValue', maxValue: roomOffer.capacity },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: roomOffer.price,
        availability:
          roomOffer.available > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        url,
      },
    });
  }

  return (
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      <meta name="keywords" content={pageKeywords} />
      <meta
        name="robots"
        content={noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}
      />
      <link rel="canonical" href={url} />

      <meta property="og:type" content={type} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:site_name" content={seoDefaults.siteName} />
      <meta property="og:locale" content="en_IN" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDescription} />
      <meta name="twitter:image" content={imageUrl} />

      <script type="application/ld+json">{JSON.stringify(graph)}</script>
    </Helmet>
  );
};

export default SEO;
