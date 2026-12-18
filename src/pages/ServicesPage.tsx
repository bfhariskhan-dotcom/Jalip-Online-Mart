import {CheckCircle2, Gift, PackageCheck, Scissors, Sparkles, Store, Truck} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {Link} from 'react-router-dom';
import {Breadcrumbs, buildBreadcrumbSchema} from '../components/Breadcrumbs';
import {DocumentMeta} from '../components/DocumentMeta';
import {useStore} from '../context/StoreContext';
import {ServiceItem} from '../data/products';
import {trackGenerateLead} from '../lib/analytics';

const ICON_MAP: Record<ServiceItem['iconName'], typeof Sparkles> = {
  Sparkles,
  Scissors,
  Gift,
  Truck,
  PackageCheck,
  Store,
};

export function ServicesPage() {
  const {services, settings, submitInquiry} = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState(
    services[1]?.title || services[0]?.title || 'Bridal Lace & Tailoring Supply',
  );
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const cleanWa = settings.whatsappNumber.replace(/\D/g, '');
  const waHref = `https://wa.me/${cleanWa}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await submitInquiry({
        source: 'Services',
        name,
        phone,
        subject: serviceType,
        message: notes.trim() || `Requested quote for ${serviceType}`,
      });
      trackGenerateLead('Services');
      setSubmitted(true);
    } catch {
      setError('Could not save your request right now. Please message us via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const breadcrumbItems = [{label: 'Home', to: '/'}, {label: 'Services'}];
  const servicesSchema = [
    buildBreadcrumbSchema(breadcrumbItems, origin),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `${settings.brandName} Services`,
      itemListElement: services.map((s, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Service',
          name: s.title,
          description: s.description,
          provider: {
            '@type': 'Store',
            name: settings.brandName,
          },
          areaServed: 'Tobah & Nationwide Pakistan',
        },
      })),
    },
  ];

  return (
    <div>
      <DocumentMeta
        title={`Services – ${settings.brandName}`}
        description={`Explore retail delivery, bridal lace tailoring supplies, custom gift hampers, and wholesale restocking at ${settings.brandName}.`}
        keywords="bridal lace dyeing Tobah, tailoring lace supply, gift hamper packing, wholesale cosmetics Tobah, Jalip Online Mart services"
        canonicalPath="/services"
        schema={servicesSchema}
      />

      {/* Page Hero */}
      <section className="bg-[#0B3B2E] text-[#FAF8F4] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbItems} inverted className="mb-5" />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A84B]">
            Retail, Tailoring &amp; Wholesale Services
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            Crafted Around Your Family, Boutique &amp; Daily Needs
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#D3E0DA] leading-relaxed">
            Whether you are preparing a bridal trousseau at Raja Lace &amp; General Store or
            ordering household and skincare staples from Jalip Traders, our team supports both
            individual shoppers and trade buyers.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {services.map((service) => {
            const Icon = ICON_MAP[service.iconName] ?? Sparkles;
            return (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-lg border border-[#0B3B2E]/12 bg-white p-7 shadow-xs transition-transform duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans tabular-nums text-sm font-semibold text-[#B8862D]">
                      {service.number}
                    </span>
                    <Icon className="h-5 w-5 text-[#0B3B2E]" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-[#141A18]">{service.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#55615C]">
                    {service.description}
                  </p>
                </div>

                {service.highlights && service.highlights.length > 0 && (
                  <ul className="mt-6 pt-5 border-t border-[#0B3B2E]/10 space-y-2 text-xs font-medium text-[#141A18]">
                    {service.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-xs bg-[#B8862D] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}

          {/* Direct Store Action Card */}
          <div className="flex flex-col justify-between rounded-lg border border-[#B8862D]/35 bg-[#F2EDE3] p-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B8862D]">
                Ready to Order
              </p>
              <h2 className="mt-3 text-xl font-bold text-[#141A18]">
                Visit Main Bazaar or Shop Online
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#47544F]">
                Browse our ready-to-ship collection online or call our counter directly at{' '}
                <span className="font-sans font-semibold tabular-nums text-[#0B3B2E]">
                  {settings.phoneDisplay}
                </span>{' '}
                for custom dye-matching and gift packing.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="rounded-md bg-[#0B3B2E] px-5 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#135342] transition-colors"
              >
                Open Shop
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border border-[#0B3B2E]/25 bg-white px-5 py-2.5 text-xs font-semibold text-[#0B3B2E] hover:bg-[#FAF8F4] transition-colors"
              >
                WhatsApp Desk
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Service & Wholesale Inquiry Form */}
      <section className="border-t border-[#0B3B2E]/10 bg-white py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8862D]">
              Custom &amp; Bulk Requests
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#141A18]">
              Request a Tailoring, Gift, or Wholesale Quote
            </h2>
          </div>

          {submitted ? (
            <div className="mt-8 rounded-lg border border-[#0B3B2E]/20 bg-[#FAF8F4] p-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#0B3B2E]" />
              <h3 className="mt-3 text-xl font-bold text-[#141A18]">
                Inquiry Recorded for {name}
              </h3>
              <p className="mt-2 text-sm text-[#55615C]">
                Our counter team will contact you at{' '}
                <span className="font-sans font-semibold tabular-nums">{phone}</span>. For urgent
                same-day service, forward your request straight to our WhatsApp desk.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={`${waHref}?text=${encodeURIComponent(
                    `Assalam-o-Alaikum, I submitted a ${serviceType} inquiry.\nName: ${name}\nPhone: ${phone}\nNotes: ${notes}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                >
                  Send via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setPhone('');
                    setNotes('');
                  }}
                  className="rounded-md border border-[#0B3B2E]/20 px-5 py-2.5 text-sm font-semibold text-[#141A18] hover:bg-[#F2EDE3] cursor-pointer"
                >
                  New Request
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5 rounded-lg border border-[#0B3B2E]/10 bg-[#FAF8F4] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="srv-name" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                    Your Full Name
                  </label>
                  <input
                    id="srv-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ayesha Tariq"
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="srv-phone" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                    Mobile / WhatsApp Number
                  </label>
                  <input
                    id="srv-phone"
                    type="tel"
                    required
                    minLength={7}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-white px-3.5 py-2.5 text-sm font-sans font-semibold tabular-nums focus:border-[#0B3B2E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="srv-type" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                  Service Category
                </label>
                <select
                  id="srv-type"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full rounded-md border border-[#0B3B2E]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:outline-none"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="srv-notes" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                  Requirement Details
                </label>
                <textarea
                  id="srv-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Specify yardage, shade preferences, gift box quantity, or wholesale items..."
                  className="w-full rounded-md border border-[#0B3B2E]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#0B3B2E] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Request...' : 'Submit Service Request'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
