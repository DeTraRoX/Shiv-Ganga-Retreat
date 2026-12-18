import { useState } from 'react';
import { ChevronDown, Quote, Star } from 'lucide-react';
import { faqs, testimonials } from '../data/hotelInfo';

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="section-padding bg-sand/70 bg-sunset-mesh">
      <div className="container-custom">
        <div className="mb-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="section-eyebrow">
              <span className="w-6 h-px bg-gold-500" />
              Guest Experiences
              <span className="w-6 h-px bg-gold-500" />
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-teal-900 mt-3">
              Trusted by Families, Pilgrims & AIIMS Visitors
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((item) => (
              <div
                key={item.name}
                className="card-premium p-7 border border-gold-200/80 bg-ivory flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1 text-gold-400">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="w-6 h-6 text-gold-300" />
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed mb-5 italic">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="border-t border-sand pt-3.5">
                  <p className="font-display font-bold text-teal-900 text-base">{item.name}</p>
                  <p className="text-xs text-gold-600 font-semibold">{item.origin}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="section-eyebrow">
              <span className="w-6 h-px bg-gold-500" />
              Helpful Information
              <span className="w-6 h-px bg-gold-500" />
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-teal-900 mt-3">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className={`rounded-2xl border overflow-hidden transition-all ${
                    isOpen
                      ? 'bg-white border-gold-400 shadow-card'
                      : 'bg-ivory border-gold-200/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-display font-semibold text-teal-900 hover:bg-gold-50/40 transition"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-gold-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-stone-600 leading-relaxed border-t border-sand pt-3">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
