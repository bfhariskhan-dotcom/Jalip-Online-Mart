import {ArrowRight, Award, MapPin, Store} from 'lucide-react';
import {Link} from 'react-router-dom';
import {DocumentMeta} from '../components/DocumentMeta';
import {STORE_INFO} from '../data/products';

export function AboutPage() {
  return (
    <div>
      <DocumentMeta
        title="About Us – Jalip Online Mart"
        description="Learn about Jalip Online Mart, uniting Jalip Traders and Raja Lace & General Store near Karoli Chowk, Main Bazaar, Toba."
      />

      {/* Editorial Header */}
      <section className="bg-[#0B3B2E] text-[#FAF8F4] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A84B]">
            Our Heritage &amp; Stores
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            Uniting Jalip Traders &amp; Raja Lace Under One Trusted Name
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#D3E0DA] leading-relaxed">
            Rooted in the heart of Main Bazaar near Karoli Chowk, Toba Tek Singh, Jalip Online Mart
            brings decades of neighborhood retail trust into a clear, dependable online storefront.
          </p>
        </div>
      </section>

      {/* Two Stores Story Split */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6">
            <div className="h-full min-h-[340px] overflow-hidden rounded-lg border border-[#0B3B2E]/10 bg-[#F2EDE3]">
              <img
                src="https://images.pexels.com/photos/5498225/pexels-photo-5498225.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="Jalip Online Mart retail store aisles and stocked shelves"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = '/src/assets/images/hero_jalip_boutique_1797154200970.jpg';
                }}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#141A18]">
              Built on Everyday Reliability in Toba
            </h2>
            <p className="text-base leading-relaxed text-[#47544F]">
              Customers across Toba know our family counters firsthand:{' '}
              <strong className="font-semibold text-[#141A18]">Jalip Traders</strong> for genuine
              beauty creams, skincare, cosmetics, and general merchandise, and{' '}
              <strong className="font-semibold text-[#141A18]">Raja Lace &amp; General Store</strong>{' '}
              near Karoli Chowk for bridal laces, tailoring materials, baby care, and hosiery gifts.
            </p>
            <p className="text-base leading-relaxed text-[#47544F]">
              By launching <strong className="font-semibold text-[#141A18]">Jalip Online Mart</strong>,
              we made it effortless for families and boutiques to inspect products, confirm fair
              market prices in PKR, and place Cash on Delivery or WhatsApp orders from home.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[#0B3B2E]/10">
              <div className="rounded-lg border border-[#0B3B2E]/10 bg-white p-5">
                <Store className="h-5 w-5 text-[#0B3B2E]" />
                <h3 className="mt-3 text-base font-bold text-[#141A18]">Jalip Traders</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#55615C]">
                  Beauty creams, serums, color cosmetics, daily general store staples, and curated
                  gift hampers.
                </p>
              </div>

              <div className="rounded-lg border border-[#0B3B2E]/10 bg-white p-5">
                <Award className="h-5 w-5 text-[#B8862D]" />
                <h3 className="mt-3 text-base font-bold text-[#141A18]">
                  Raja Lace &amp; General Store
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#55615C]">
                  Bridal zari laces, tailoring trims, threads, baby essentials, and combed cotton
                  hosiery.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Location Callout */}
      <section className="border-t border-[#0B3B2E]/10 bg-[#F2EDE3]/70 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#0B3B2E] text-[#D4A84B]">
              <MapPin className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#141A18]">Visit Us in Main Bazaar, Toba</h2>
              <p className="mt-1 text-sm text-[#47544F]">
                Raja Lace &amp; General Store / Jalip Traders, {STORE_INFO.shortAddress} · Phone:{' '}
                <span className="font-sans font-bold tabular-nums text-[#0B3B2E]">
                  {STORE_INFO.phoneDisplay}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-md bg-[#0B3B2E] px-5 py-2.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] transition-colors"
            >
              <span>Explore Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center rounded-md border border-[#0B3B2E]/25 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B3B2E] hover:bg-[#FAF8F4] transition-colors"
            >
              Contact Details
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
