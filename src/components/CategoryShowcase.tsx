import {ArrowRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {CATEGORIES} from '../data/products';

export function CategoryShowcase() {
  const departments = CATEGORIES.filter((c) => c.id !== 'all');

  return (
    <section
      aria-label="Shop by Category"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-6"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8862D]">
            Store Departments
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#141A18]">
            Shop by Category
          </h2>
        </div>

        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0B3B2E] hover:text-[#B8862D] transition-colors whitespace-nowrap shrink-0"
        >
          <span>View All</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* 2 cards per row on mobile, 3 on tablet, 6 on desktop */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {departments.map((cat) => (
          <Link
            key={cat.id}
            to={`/shop?category=${cat.id}`}
            className="group relative overflow-hidden rounded-lg border border-[#0B3B2E]/12 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EDE3]">
              <img
                src={cat.image}
                alt={cat.label}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (e.currentTarget.src !== cat.fallbackImage) {
                    e.currentTarget.src = cat.fallbackImage;
                  }
                }}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
              />
            </div>
            <div className="p-3 text-center">
              <h3 className="text-xs sm:text-sm font-bold text-[#141A18] group-hover:text-[#0B3B2E] transition-colors truncate">
                {cat.label}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
