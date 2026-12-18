import {ArrowRight, ChevronLeft, ChevronRight} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {useStore} from '../context/StoreContext';

export function HeroSlider() {
  const {heroSlides} = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [fallbacks, setFallbacks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (activeIndex >= heroSlides.length) {
      setActiveIndex(0);
    }
  }, [heroSlides.length, activeIndex]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  if (heroSlides.length === 0) return null;

  const currentSlide = heroSlides[activeIndex] ?? heroSlides[0];

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % heroSlides.length);
  };

  return (
    <section
      aria-label="Featured Storefront Banners"
      className="relative w-full overflow-hidden bg-[#07281F] h-[460px] sm:h-[560px] lg:h-[640px]"
    >
      {heroSlides.map((slide, index) => {
        const isCurrent = index === activeIndex;
        const src = fallbacks[slide.id] ? slide.fallbackImage : slide.image;
        return (
          <div
            key={slide.id}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-all duration-700 ease-out ${
              isCurrent
                ? 'opacity-100 translate-x-0 z-10'
                : 'opacity-0 translate-x-6 z-0 pointer-events-none'
            }`}
          >
            <img
              src={src}
              alt={slide.imageAlt || slide.headline}
              title={slide.headline}
              fetchPriority={index === 0 ? 'high' : 'auto'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() =>
                setFallbacks((prev) => (prev[slide.id] ? prev : {...prev, [slide.id]: true}))
              }
              className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out ${
                isCurrent ? 'scale-105' : 'scale-100'
              }`}
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#07281F]/92 via-[#07281F]/68 to-[#07281F]/25"
              aria-hidden="true"
            />
          </div>
        );
      })}

      <div className="relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#D4A84B]">
            {currentSlide.kicker}
          </p>

          <h1 className="mt-3 text-3xl sm:text-5xl lg:text-[3.55rem] font-bold leading-[1.12] text-[#FAF8F4] tracking-tight">
            {currentSlide.headline}
          </h1>

          <p className="mt-3.5 max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed text-[#E3EBE7]">
            {currentSlide.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              to={currentSlide.ctaTo || '/shop'}
              className="inline-flex items-center gap-2 rounded-md bg-[#B8862D] px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold text-[#FAF8F4] shadow-md transition-all duration-200 hover:bg-[#C99638] hover:-translate-y-0.5 whitespace-nowrap"
            >
              <span>{currentSlide.ctaLabel || 'Explore'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-md border border-[#FAF8F4]/35 bg-[#07281F]/50 px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#FAF8F4] backdrop-blur-xs transition-colors hover:bg-[#FAF8F4]/15 whitespace-nowrap"
            >
              Visit Tobah Store
            </Link>
          </div>
        </div>
      </div>

      {heroSlides.length > 1 && (
        <div className="absolute bottom-5 left-0 right-0 z-20 mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2" role="tablist" aria-label="Banner slides">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Slide ${idx + 1}: ${slide.headline}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-sm transition-all duration-300 cursor-pointer ${
                  idx === activeIndex ? 'w-9 bg-[#D4A84B]' : 'w-4 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-md border border-white/25 bg-[#07281F]/65 text-white backdrop-blur-xs transition-colors hover:bg-[#0B3B2E] cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-md border border-white/25 bg-[#07281F]/65 text-white backdrop-blur-xs transition-colors hover:bg-[#0B3B2E] cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
