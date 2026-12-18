import {ArrowRight, Award, MapPin, Store} from 'lucide-react';
import {Link} from 'react-router-dom';
import {Breadcrumbs, buildBreadcrumbSchema} from '../components/Breadcrumbs';
import {DocumentMeta} from '../components/DocumentMeta';
import {useStore} from '../context/StoreContext';

export function AboutPage() {
  const {settings} = useStore();
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const breadcrumbItems = [{label: 'Home', to: '/'}, {label: 'About Us'}];
  const aboutImg =
    settings.aboutImage ||
    'https://images.pexels.com/photos/16211537/pexels-photo-16211537.jpeg?auto=compress&cs=tinysrgb&w=1200';

  const aboutSchema = [
    buildBreadcrumbSchema(breadcrumbItems, origin),
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: `About ${settings.brandName}`,
      description: `Learn about ${settings.brandName}, uniting Jalip Traders and Raja Lace & General Store ${settings.shortAddress}.`,
      url: `${origin}/about`,
      mainEntity: {
        '@type': 'Store',
        name: settings.brandName,
        alternateName: ['Jalip Traders', 'Raja Lace & General Store'],
        telephone: settings.phoneDisplay,
        address: {
          '@type': 'PostalAddress',
          streetAddress: settings.address,
          addressLocality: 'Tobah',
          addressCountry: 'PK',
        },
      },
    },
  ];

  return (
    <div>
      <DocumentMeta
        title={`About Us – ${settings.brandName}`}
        description={`Learn about ${settings.brandName}, uniting Jalip Traders and Raja Lace & General Store ${settings.shortAddress}.`}
        keywords="Jalip Traders Tobah, Raja Lace General Store, Main Bazaar Tobah, about Jalip Online Mart"
        canonicalPath="/about"
        ogImage={aboutImg}
        schema={aboutSchema}
      />

      {/* Editorial Header */}
      <section className="bg-[#0B3B2E] text-[#FAF8F4] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbItems} inverted className="mb-5" />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A84B]">
            Our Heritage &amp; Stores
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            {settings.aboutHeadline}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#D3E0DA] leading-relaxed">
            Rooted in {settings.address}, {settings.brandName} brings decades of neighborhood retail
            trust into a clear, dependable online storefront.
          </p>
        </div>
      </section>

      {/* Two Stores Story Split */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6">
            <div className="h-full min-h-[340px] overflow-hidden rounded-lg border border-[#0B3B2E]/10 bg-[#F2EDE3]">
              <img
                src={aboutImg}
                alt={`${settings.brandName} retail store aisles and stocked shelves`}
                title={`${settings.brandName} – Main Bazaar Tobah`}
                decoding="async"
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
              Built on Everyday Reliability in Tobah
            </h2>
            <p className="text-base leading-relaxed text-[#47544F]">{settings.aboutBodyOne}</p>
            <p className="text-base leading-relaxed text-[#47544F]">{settings.aboutBodyTwo}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[#0B3B2E]/10">
              <div className="rounded-lg border border-[#0B3B2E]/10 bg-white p-5">
                <Store className="h-5 w-5 text-[#0B3B2E]" />
                <h3 className="mt-3 text-base font-bold text-[#141A18]">Jalip Traders</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#55615C]">
                  {settings.jalipTradersNote}
                </p>
              </div>

              <div className="rounded-lg border border-[#0B3B2E]/10 bg-white p-5">
                <Award className="h-5 w-5 text-[#B8862D]" />
                <h3 className="mt-3 text-base font-bold text-[#141A18]">
                  Raja Lace &amp; General Store
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#55615C]">
                  {settings.rajaLaceNote}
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
              <h2 className="text-xl font-bold text-[#141A18]">Visit Us in Main Bazaar, Tobah</h2>
              <p className="mt-1 text-sm text-[#47544F]">
                Raja Lace &amp; General Store / Jalip Traders, {settings.shortAddress} · Phone:{' '}
                <span className="font-sans font-bold tabular-nums text-[#0B3B2E]">
                  {settings.phoneDisplay}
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
