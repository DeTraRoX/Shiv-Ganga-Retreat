import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Amenities from '../components/Amenities';
import { hotelInfo } from '../data/hotelInfo';

const AboutPage = () => (
  <>
    <SEO
      title="About Us"
      description="Learn about Hotel Shiv Ganga Retreat in Rishikesh — comfortable AC and Non AC accommodation near AIIMS Road, Uttarakhand."
      path="/about"
      breadcrumbs={[
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
      ]}
    />
    <section className="pt-28 pb-8 bg-teal-gradient text-white">
      <div className="container-custom section-padding pt-8 pb-12">
        <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">About {hotelInfo.name}</h1>
        <p className="text-white/80 max-w-2xl">{hotelInfo.tagline}</p>
      </div>
    </section>

    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <img
            src="/images/hotel/hero-exterior.jpg"
            alt="Hotel Shiv Ganga Retreat exterior"
            className="rounded-2xl shadow-premium"
            loading="lazy"
          />
          <div>
            <h2 className="text-2xl font-display font-bold text-teal-900 mb-4">Our Story</h2>
            <p className="text-gray-600 leading-relaxed mb-4">{hotelInfo.description}</p>
            <p className="text-gray-600 leading-relaxed mb-6">
              With well-appointed rooms, an on-site restaurant, and a dedicated team, we strive to
              provide every guest with a comfortable and memorable experience. Whether you visit for
              pilgrimage, business, or leisure, Hotel Shiv Ganga Retreat welcomes you warmly.
            </p>
            <Link to="/booking" className="btn-primary">Book Your Stay</Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <img src="/images/hotel/interior-reception.jpg" alt="Reception area" className="rounded-2xl shadow-card" loading="lazy" />
          <img src="/images/hotel/facilities-restaurant.jpg" alt="Restaurant" className="rounded-2xl shadow-card" loading="lazy" />
          <img src="/images/hotel/interior-corridor.jpg" alt="Hotel corridor" className="rounded-2xl shadow-card" loading="lazy" />
        </div>
      </div>
    </section>

    <Amenities />
  </>
);

export default AboutPage;
