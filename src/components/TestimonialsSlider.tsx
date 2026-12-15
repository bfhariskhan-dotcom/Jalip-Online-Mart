import {ChevronLeft, ChevronRight, Quote} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useStore} from '../context/StoreContext';

export function TestimonialsSlider() {
  const {testimonials} = useStore();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (active >= testimonials.length) {
      setActive(0);
    }
  }, [testimonials.length, active]);

  useEffect(() => {
    if (testimonials.length <= 1) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [testimonials.length]);

  if (testimonials.length === 0) return null;

  const prev = () => setActive((p) => (p - 1 + testimonials.length) % testimonials.length);
  const next = () => setActive((p) => (p + 1) % testimonials.length);

  return (
    <section
      aria-label="Customer Testimonials"
      className="border-y border-[#0B3B2E]/10 bg-[#F2EDE3]/65 py-14 lg:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8862D]">
              Trusted Across Tobah
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#141A18]">
              Customer Testimonials
            </h2>
          </div>

          {testimonials.length > 1 && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#0B3B2E]/20 bg-white text-[#0B3B2E] transition-colors hover:bg-[#0B3B2E] hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#0B3B2E]/20 bg-white text-[#0B3B2E] transition-colors hover:bg-[#0B3B2E] hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{transform: `translate3d(-${active * 100}%, 0, 0)`}}
          >
            {testimonials.map((item) => (
              <div key={item.id} className="w-full shrink-0 px-0.5">
                <div className="rounded-lg border border-[#0B3B2E]/10 bg-white p-6 sm:p-10 shadow-xs">
                  <Quote className="h-7 w-7 text-[#B8862D]/70 mb-4" />
                  <p className="text-base sm:text-xl leading-relaxed text-[#141A18] font-display max-w-4xl">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="mt-6 pt-4 border-t border-[#0B3B2E]/10 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#0B3B2E]">{item.name}</p>
                      <p className="text-xs text-[#55615C]">{item.role}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {testimonials.length > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            {testimonials.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                aria-label={`View testimonial from ${t.name}`}
                onClick={() => setActive(idx)}
                className={`h-1.5 rounded-sm transition-all duration-300 cursor-pointer ${
                  idx === active ? 'w-8 bg-[#0B3B2E]' : 'w-4 bg-[#0B3B2E]/25 hover:bg-[#0B3B2E]/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
