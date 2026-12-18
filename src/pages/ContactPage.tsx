import {CheckCircle2, Clock, MapPin, Phone, Store} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {Breadcrumbs, buildBreadcrumbSchema} from '../components/Breadcrumbs';
import {DocumentMeta} from '../components/DocumentMeta';
import {SocialIcons} from '../components/SocialIcons';
import {useStore} from '../context/StoreContext';
import {trackGenerateLead} from '../lib/analytics';

export function ContactPage() {
  const {settings, submitInquiry} = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const cleanWa = settings.whatsappNumber.replace(/\D/g, '');
  const telHref = `tel:+${cleanWa}`;
  const waHref = `https://wa.me/${cleanWa}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await submitInquiry({
        source: 'Contact',
        name,
        phone,
        subject,
        message,
      });
      trackGenerateLead('Contact');
      setSent(true);
    } catch {
      setError('Could not save your inquiry right now. Please message us directly via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const breadcrumbItems = [{label: 'Home', to: '/'}, {label: 'Contact Us'}];
  const contactSchema = [
    buildBreadcrumbSchema(breadcrumbItems, origin),
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: `Contact ${settings.brandName}`,
      url: `${origin}/contact`,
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
        openingHours: ['Sa-Th 09:30-21:30', 'Fr 14:30-21:30'],
      },
    },
  ];

  return (
    <div>
      <DocumentMeta
        title={`Contact Us – ${settings.brandName}`}
        description={`Contact ${settings.brandName} at Raja Lace & General Store, ${settings.shortAddress}. Call ${settings.phoneDisplay}.`}
        keywords="Jalip Online Mart contact, Raja Lace Main Bazaar Tobah, Jalip Traders phone number, WhatsApp order Tobah"
        canonicalPath="/contact"
        schema={contactSchema}
      />

      {/* Page Header */}
      <section className="bg-[#0B3B2E] text-[#FAF8F4] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbItems} inverted className="mb-5" />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A84B]">
            Main Bazaar, Tobah
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            Connect With Our Store Team
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#D3E0DA] leading-relaxed">
            Reach out for product availability, custom lace matching, gift box customization, or
            order updates.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Storefront Info Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-lg border border-[#0B3B2E]/12 bg-white p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F2EDE3] text-[#0B3B2E]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#141A18]">Store Address</h2>
                  <p className="mt-1 text-sm text-[#47544F] leading-relaxed">
                    Raja Lace &amp; General Store
                    <br />
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-[#0B3B2E]/8 pt-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F2EDE3] text-[#0B3B2E]">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#141A18]">Partner Counters</h2>
                  <p className="mt-1 text-sm text-[#47544F]">
                    Jalip Traders &amp; Raja Lace &amp; General Store
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-[#0B3B2E]/8 pt-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F2EDE3] text-[#0B3B2E]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#141A18]">Phone &amp; WhatsApp</h2>
                  <a
                    href={telHref}
                    className="mt-1 inline-block font-sans font-semibold tabular-nums text-base text-[#0B3B2E] hover:text-[#B8862D] transition-colors"
                  >
                    {settings.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-[#0B3B2E]/8 pt-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F2EDE3] text-[#0B3B2E]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#141A18]">Store Hours</h2>
                  <p className="mt-1 text-sm text-[#47544F] leading-relaxed">{settings.hours}</p>
                </div>
              </div>

              {/* Official Colorful Social Icons Only (zero text beside icons) */}
              <div className="border-t border-[#0B3B2E]/8 pt-5">
                <SocialIcons size="md" />
              </div>
            </div>
          </div>

          {/* Right Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-[#0B3B2E]/12 bg-white p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-[#141A18]">Send a Message</h2>
              <p className="mt-1.5 text-sm text-[#55615C]">
                Ask about any cream, cosmetic shade, baby product, or lace yardage.
              </p>

              {sent ? (
                <div className="mt-8 rounded-lg border border-[#0B3B2E]/15 bg-[#FAF8F4] p-7 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#0B3B2E]" />
                  <h3 className="mt-3 text-xl font-bold text-[#141A18]">Message Saved</h3>
                  <p className="mt-2 text-sm text-[#55615C]">
                    Thank you, {name}. Our team has received your inquiry and you can also forward it
                    to our WhatsApp desk for immediate counter response.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a
                      href={`${waHref}?text=${encodeURIComponent(
                        `Assalam-o-Alaikum ${settings.brandName}!\nName: ${name}\nPhone: ${phone}\nSubject: ${subject || 'General Inquiry'}\nMessage: ${message}`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                    >
                      Open in WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSent(false);
                        setName('');
                        setPhone('');
                        setSubject('');
                        setMessage('');
                      }}
                      className="rounded-md border border-[#0B3B2E]/20 px-5 py-2.5 text-sm font-semibold text-[#141A18] hover:bg-[#F2EDE3] cursor-pointer"
                    >
                      Send Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        minLength={2}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                        Phone / WhatsApp
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        minLength={7}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="03XX-XXXXXXX"
                        className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-sans font-semibold tabular-nums focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                      Topic
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Product inquiry, bridal lace, gift order..."
                      className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-msg" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                      Message
                    </label>
                    <textarea
                      id="contact-msg"
                      rows={5}
                      required
                      minLength={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can Jalip Traders or Raja Lace help you today?"
                      className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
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
                    className="w-full rounded-md bg-[#0B3B2E] px-6 py-3.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting ? 'Sending Inquiry...' : 'Send Inquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
