import {CheckCircle2, Clock, MapPin, Phone, Store} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {useStore} from '../context/StoreContext';
import {SocialIcons} from './SocialIcons';

export function HomeContactSection() {
  const {settings, submitInquiry} = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const cleanWa = settings.whatsappNumber.replace(/\D/g, '');
  const telHref = `tel:+${cleanWa}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await submitInquiry({
        source: 'Home',
        name,
        phone,
        message,
      });
      setSent(true);
    } catch {
      setError('Could not save inquiry right now. Please message us on WhatsApp directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact-section"
      aria-label="Contact Jalip Online Mart"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between rounded-lg border border-[#0B3B2E]/12 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8862D]">
              Visit or Message Us
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#141A18]">Contact Us</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#55615C]">
              Visit our counters in Main Bazaar Tobah or reach out directly for retail orders,
              tailoring laces, and bulk inquiries.
            </p>
          </div>

          <div className="space-y-4 text-sm text-[#47544F]">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#0B3B2E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#141A18]">Address</p>
                <p>Raja Lace &amp; General Store, {settings.shortAddress}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Store className="h-5 w-5 text-[#0B3B2E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#141A18]">Partner Shops</p>
                <p>Jalip Traders &amp; Raja Lace &amp; General Store</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-[#0B3B2E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#141A18]">Phone &amp; WhatsApp</p>
                <a
                  href={telHref}
                  className="font-sans font-bold tabular-nums text-[#0B3B2E] hover:text-[#B8862D] transition-colors"
                >
                  {settings.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-[#0B3B2E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#141A18]">Hours</p>
                <p className="text-xs leading-relaxed">{settings.hours}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#0B3B2E]/10">
            <SocialIcons size="md" />
          </div>
        </div>

        <div className="lg:col-span-7 rounded-lg border border-[#0B3B2E]/12 bg-white p-6 sm:p-8 shadow-xs">
          <h3 className="text-xl sm:text-2xl font-bold text-[#141A18]">Quick Store Inquiry</h3>
          <p className="mt-1.5 text-sm text-[#55615C]">
            Ask for item prices, shade availability, or same-day delivery in Tobah.
          </p>

          {sent ? (
            <div className="mt-6 rounded-lg border border-[#0B3B2E]/15 bg-[#FAF8F4] p-7 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#0B3B2E]" />
              <h4 className="mt-3 text-lg font-bold text-[#141A18]">
                Message Saved, {name}
              </h4>
              <p className="mt-1.5 text-sm text-[#55615C]">
                Your inquiry has been saved to our store desk. You can also send it directly on
                WhatsApp for an instant reply.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <a
                  href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                    `Assalam-o-Alaikum!\nName: ${name}\nPhone: ${phone}\nMessage: ${message}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  Send via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setPhone('');
                    setMessage('');
                  }}
                  className="rounded-md border border-[#0B3B2E]/20 px-5 py-2.5 text-sm font-semibold text-[#141A18] hover:bg-[#F2EDE3] cursor-pointer"
                >
                  New Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="home-c-name" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="home-c-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="home-c-phone" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                    Mobile / WhatsApp
                  </label>
                  <input
                    id="home-c-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-sans tabular-nums focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="home-c-msg" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                  Message
                </label>
                <textarea
                  id="home-c-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us which beauty cream, cosmetic item, baby product, or lace you need..."
                  className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#0B3B2E] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
