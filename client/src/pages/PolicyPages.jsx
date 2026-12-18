import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { hotelInfo } from '../data/hotelInfo';

const PolicyPage = ({ title, content, path }) => (
  <>
    <SEO title={title} description={`${title} for ${hotelInfo.name}`} path={path} />
    <section className="pt-28 section-padding bg-cream min-h-screen">
      <div className="container-custom max-w-3xl">
        <h1 className="text-3xl font-display font-bold text-teal-900 mb-6">{title}</h1>
        <div className="prose prose-teal max-w-none text-gray-600 leading-relaxed whitespace-pre-line">
          {content}
        </div>
        <Link to="/" className="btn-secondary mt-8 inline-block">Back to Home</Link>
      </div>
    </section>
  </>
);

export const PrivacyPolicyPage = () => (
  <PolicyPage
    title="Privacy Policy"
    path="/privacy-policy"
    content={`At ${hotelInfo.name}, we respect your privacy and are committed to protecting your personal information.

We collect information you provide when making a booking or contacting us, including your name, email, phone number, and payment details (processed securely via Razorpay).

We use this information solely to process bookings, communicate with you, and improve our services. We do not sell your personal data to third parties.

For questions about this policy, contact us at ${hotelInfo.phone}.`}
  />
);

export const TermsPage = () => (
  <PolicyPage
    title="Terms & Conditions"
    path="/terms"
    content={`By using the website and booking services of ${hotelInfo.name}, you agree to the following terms:

• All bookings are subject to availability and confirmation.
• Guests must provide valid identification at check-in.
• Check-out time: ${hotelInfo.checkOut}.
• The hotel reserves the right to refuse service for violation of house rules.
• Prices are subject to change without notice until booking is confirmed.

For full terms, please contact the hotel directly.`}
  />
);

export const CancellationPolicyPage = () => (
  <PolicyPage
    title="Cancellation & Refund Policy"
    path="/cancellation-policy"
    content={`At ${hotelInfo.name}, we aim to keep cancellations fair and transparent:

• Free Cancellation (48+ Hours Before Check-in): Cancel at least 48 hours prior to 12:00 PM IST on your check-in date for a 100% refund of the total booking amount.
• Late Cancellation (Within 48 Hours of Check-in): Cancellations made less than 48 hours before 12:00 PM IST on the check-in date incur a 1-night retention charge (including applicable GST); any remaining nights' balance is automatically refunded.
• Past Check-in / No-Show: Once check-in time (12:00 PM IST) has passed, online self-cancellation closes and no-show retention applies. Please call ${hotelInfo.phone} for special assistance.
• Refund Processing: Approved refunds are initiated immediately back to your original UPI/card payment method and typically reflect within 5–7 business days.
• Self-Service Cancellation: You can view or cancel your booking anytime on our Track & Manage Booking page using your Booking ID and registered email or mobile number.`}
  />
);

export default PolicyPage;
