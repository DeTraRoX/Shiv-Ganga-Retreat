import SEO from '../components/SEO';
import Gallery from '../components/Gallery';

const GalleryPage = () => (
  <>
    <SEO
      title="Photo Gallery"
      description="View photos of Hotel Shiv Ganga Retreat — rooms, exterior, restaurant, and facilities."
      path="/gallery"
    />
    <section className="pt-28 pb-8 bg-teal-gradient text-white">
      <div className="container-custom section-padding pt-8 pb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">Photo Gallery</h1>
        <p className="text-white/80 max-w-2xl mx-auto">
          Take a visual tour of Hotel Shiv Ganga Retreat.
        </p>
      </div>
    </section>
    <section className="section-padding bg-cream">
      <div className="container-custom">
        <Gallery />
      </div>
    </section>
  </>
);

export default GalleryPage;
