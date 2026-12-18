import SEO from '../components/SEO';
import ContactForm from '../components/ContactForm';
import ContactInfo from '../components/ContactInfo';
import Location from '../components/Location';

const ContactPage = () => (
  <>
    <SEO
      title="Contact Us"
      description="Contact Hotel Shiv Ganga Retreat in Rishikesh. Call +91 94109 01802 for AC & Non AC room bookings, inquiries, and directions to AIIMS Road."
      path="/contact"
      breadcrumbs={[
        { name: 'Home', path: '/' },
        { name: 'Contact', path: '/contact' },
      ]}
    />
    <section className="pt-28 pb-8 bg-teal-gradient text-white">
      <div className="container-custom section-padding pt-8 pb-12">
        <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">Contact Us</h1>
        <p className="text-white/80">
          Reach Hotel Shiv Ganga Retreat in Rishikesh for bookings and inquiries.
        </p>
      </div>
    </section>

    <section className="section-padding bg-cream">
      <div className="container-custom">
        <div className="grid lg:grid-cols-3 gap-8">
          <ContactInfo />
          <div className="lg:col-span-2 card-premium p-8">
            <h2 className="text-2xl font-display font-bold text-teal-900 mb-6">Send a Message</h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>

    <Location />
  </>
);

export default ContactPage;
