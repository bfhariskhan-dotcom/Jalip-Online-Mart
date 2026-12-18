import {ArrowRight} from 'lucide-react';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {CategoryShowcase} from '../components/CategoryShowcase';
import {DepartmentMarquee} from '../components/DepartmentMarquee';
import {DocumentMeta} from '../components/DocumentMeta';
import {HeroSlider} from '../components/HeroSlider';
import {HomeContactSection} from '../components/HomeContactSection';
import {ProductCard} from '../components/ProductCard';
import {TestimonialsSlider} from '../components/TestimonialsSlider';
import {useStore} from '../context/StoreContext';
import {CategoryId} from '../data/products';

export function HomePage() {
  const {products, categories, settings} = useStore();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const mainCategories = categories.filter((c) => !c.parentId);

  const visibleProducts =
    selectedCategory === 'all'
      ? products.filter((p) => p.featured).slice(0, 8)
      : products.filter((p) => p.category === selectedCategory);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const homeSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: settings.brandName,
      url: origin || '/',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/shop?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `${settings.brandName} Featured Collection`,
      itemListElement: visibleProducts.slice(0, 8).map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${origin}/product/${p.slug}`,
        name: p.name,
      })),
    },
  ];

  return (
    <div>
      <DocumentMeta
        title={settings.seoTitle || `${settings.brandName} – Beauty, Cosmetics, Lace & General Store`}
        description={
          settings.seoDescription ||
          'Shop authentic beauty creams, cosmetics, baby care, hosiery, gift sets, and tailoring laces from Jalip Traders & Raja Lace, Main Bazaar Tobah.'
        }
        keywords="Jalip Online Mart, Jalip Traders, Raja Lace, Tobah, beauty creams, cosmetics, baby care, hosiery, gift boxes, tailoring laces, general store"
        canonicalPath="/"
        ogImage={visibleProducts[0]?.image}
        schema={homeSchema}
      />

      {/* Full-Width Hero Banner Slider */}
      <HeroSlider />

      {/* Auto-Moving Department Marquee */}
      <DepartmentMarquee />

      {/* Shop by Category Section */}
      <CategoryShowcase />

      {/* Featured Collection (2-column mobile grid) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#141A18]">
              Featured Collection
            </h2>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter featured products by category"
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#EFEAE0] p-1.5"
          >
            {mainCategories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B3B2E] text-[#FAF8F4] shadow-xs'
                      : 'text-[#47544F] hover:text-[#141A18] hover:bg-white/60'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2 products per row on mobile, 3 on tablet, 4 on desktop */}
        {visibleProducts.length === 0 ? (
          <div className="mt-8 rounded-lg border border-[#0B3B2E]/10 bg-white px-6 py-14 text-center">
            <p className="text-base font-semibold text-[#141A18]">
              {products.length === 0
                ? 'Fresh store catalog is being updated.'
                : 'No products in this department yet.'}
            </p>
            <p className="mt-1.5 text-sm text-[#55615C]">
              Message us on WhatsApp or visit our Main Bazaar counter for current availability.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-md bg-[#0B3B2E] px-5 py-2.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] transition-colors"
              >
                <span>Contact Store</span>
                <ArrowRight className="h-4 w-4 text-[#D4A84B]" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <Link
                to={selectedCategory === 'all' ? '/shop' : `/shop/category/${selectedCategory}`}
                className="inline-flex items-center gap-2.5 rounded-md bg-[#0B3B2E] px-6 py-3 text-sm font-semibold text-[#FAF8F4] shadow-sm transition-all duration-200 hover:bg-[#135342] hover:-translate-y-0.5"
              >
                <span>Browse All {products.length} Store Items</span>
                <ArrowRight className="h-4 w-4 text-[#D4A84B]" />
              </Link>
            </div>
          </>
        )}
      </section>

      {/* Customer Testimonials Slider */}
      <TestimonialsSlider />

      {/* Contact Us Section on Home Page */}
      <HomeContactSection />
    </div>
  );
}
