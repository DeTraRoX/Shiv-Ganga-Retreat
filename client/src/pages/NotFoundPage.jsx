import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

const NotFoundPage = () => (
  <>
    <SEO title="Page Not Found" description="The page you are looking for does not exist." noindex />
    <section className="min-h-screen flex items-center justify-center bg-cream pt-20">
      <div className="text-center px-4">
        <h1 className="text-8xl font-display font-bold text-teal-900/20">404</h1>
        <h2 className="text-2xl font-display font-bold text-teal-900 mt-4 mb-2">Page Not Found</h2>
        <p className="text-gray-600 mb-8">The page you are looking for does not exist or has been moved.</p>
        <Link to="/" className="btn-primary">Return Home</Link>
      </div>
    </section>
  </>
);

export default NotFoundPage;
