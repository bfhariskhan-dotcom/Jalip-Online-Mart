import {Save} from 'lucide-react';
import {FormEvent, useEffect, useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {StoreSettings} from '../../data/products';
import {ImageUploaderField} from './ImageUploaderField';

export function AdminSettingsTab() {
  const {settings, saveSettings} = useStore();
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await saveSettings({
        ...draft,
        freeTobaThreshold: Number(draft.freeTobaThreshold) || 0,
        tobaDeliveryFee: Number(draft.tobaDeliveryFee) || 0,
        nationwideDeliveryFee: Number(draft.nationwideDeliveryFee) || 0,
      });
      setNotice('Store settings saved to Firestore.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="rounded-md border border-[#0B3B2E]/20 bg-[#F2EDE3] px-4 py-2.5 text-xs font-medium text-[#0B3B2E]">
          {notice}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-lg border border-[#0B3B2E]/15 bg-white p-5 sm:p-6 space-y-6 shadow-xs"
      >
        <div>
          <h2 className="text-lg font-bold text-[#141A18]">Storefront Identity &amp; Contact</h2>
          <p className="text-xs text-[#55615C]">
            Updates the Footer, Contact Us, WhatsApp button, Delivery Fees, and About Us page.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Brand Name</label>
            <input
              type="text"
              required
              value={draft.brandName}
              onChange={(e) => setDraft({...draft, brandName: e.target.value})}
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone Display</label>
            <input
              type="text"
              required
              value={draft.phoneDisplay}
              onChange={(e) => setDraft({...draft, phoneDisplay: e.target.value})}
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Digits (923...)</label>
            <input
              type="text"
              required
              value={draft.whatsappNumber}
              onChange={(e) => setDraft({...draft, whatsappNumber: e.target.value})}
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Full Store Address</label>
            <input
              type="text"
              required
              value={draft.address}
              onChange={(e) => setDraft({...draft, address: e.target.value})}
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Short Address</label>
            <input
              type="text"
              required
              value={draft.shortAddress}
              onChange={(e) => setDraft({...draft, shortAddress: e.target.value})}
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold mb-1">Store Hours</label>
            <input
              type="text"
              required
              value={draft.hours}
              onChange={(e) => setDraft({...draft, hours: e.target.value})}
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Facebook Page URL</label>
            <input
              type="url"
              value={draft.facebookUrl}
              onChange={(e) => setDraft({...draft, facebookUrl: e.target.value})}
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">TikTok Profile URL</label>
            <input
              type="url"
              value={draft.tiktokUrl}
              onChange={(e) => setDraft({...draft, tiktokUrl: e.target.value})}
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="border-t border-[#0B3B2E]/10 pt-5">
          <h3 className="text-sm font-bold text-[#141A18] mb-3">Delivery Charges (PKR)</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Free Tobah Threshold</label>
              <input
                type="number"
                min={0}
                value={draft.freeTobaThreshold}
                onChange={(e) => setDraft({...draft, freeTobaThreshold: Number(e.target.value)})}
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tobah Delivery Fee</label>
              <input
                type="number"
                min={0}
                value={draft.tobaDeliveryFee}
                onChange={(e) => setDraft({...draft, tobaDeliveryFee: Number(e.target.value)})}
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nationwide Delivery Fee</label>
              <input
                type="number"
                min={0}
                value={draft.nationwideDeliveryFee}
                onChange={(e) =>
                  setDraft({...draft, nationwideDeliveryFee: Number(e.target.value)})
                }
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#0B3B2E]/10 pt-5 space-y-4">
          <h3 className="text-sm font-bold text-[#141A18]">About Us Story Copy &amp; Photo</h3>
          <ImageUploaderField
            label="About Page Storefront Image"
            value={draft.aboutImage || ''}
            onChange={(url) => setDraft({...draft, aboutImage: url})}
          />
          <div>
            <label className="block text-xs font-semibold mb-1">About Headline</label>
            <input
              type="text"
              value={draft.aboutHeadline}
              onChange={(e) => setDraft({...draft, aboutHeadline: e.target.value})}
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Paragraph 1</label>
              <textarea
                rows={3}
                value={draft.aboutBodyOne}
                onChange={(e) => setDraft({...draft, aboutBodyOne: e.target.value})}
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Paragraph 2</label>
              <textarea
                rows={3}
                value={draft.aboutBodyTwo}
                onChange={(e) => setDraft({...draft, aboutBodyTwo: e.target.value})}
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Jalip Traders Summary</label>
              <input
                type="text"
                value={draft.jalipTradersNote}
                onChange={(e) => setDraft({...draft, jalipTradersNote: e.target.value})}
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Raja Lace Summary</label>
              <input
                type="text"
                value={draft.rajaLaceNote}
                onChange={(e) => setDraft({...draft, rajaLaceNote: e.target.value})}
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#0B3B2E]/10 pt-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#141A18]">
              SEO, Google Search Console &amp; Analytics (GA4)
            </h3>
            <p className="text-xs text-[#55615C]">
              Manage homepage SEO tags, Search Console ownership meta verification, GA4 traffic
              tracking, and crawlable XML sitemaps.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold">Homepage SEO Title</label>
                <span className="font-sans text-[11px] tabular-nums text-[#55615C]">
                  {(draft.seoTitle || '').length} chars
                </span>
              </div>
              <input
                type="text"
                value={draft.seoTitle || ''}
                onChange={(e) => setDraft({...draft, seoTitle: e.target.value})}
                placeholder="Jalip Online Mart – Beauty, Cosmetics, Lace & General Store"
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Google Analytics 4 (GA4) Measurement ID
              </label>
              <input
                type="text"
                value={draft.ga4MeasurementId || ''}
                onChange={(e) => setDraft({...draft, ga4MeasurementId: e.target.value.trim()})}
                placeholder="G-XXXXXXXXXX"
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans"
              />
            </div>

            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold">Homepage Meta Description</label>
                <span className="font-sans text-[11px] tabular-nums text-[#55615C]">
                  {(draft.seoDescription || '').length} / 160 chars
                </span>
              </div>
              <textarea
                rows={2}
                value={draft.seoDescription || ''}
                onChange={(e) => setDraft({...draft, seoDescription: e.target.value})}
                placeholder="Shop beauty creams, cosmetics, baby care, hosiery, gift sets, and tailoring laces at Jalip Online Mart, Main Bazaar Tobah."
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                Google Search Console Verification Code (meta tag content value)
              </label>
              <input
                type="text"
                value={draft.googleSiteVerification || ''}
                onChange={(e) =>
                  setDraft({...draft, googleSiteVerification: e.target.value.trim()})
                }
                placeholder="Paste the content=&quot;...&quot; code from Google Search Console HTML tag method"
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-md border border-[#0B3B2E]/12 bg-[#FAF8F4] px-4 py-3 text-xs">
            <span className="font-semibold text-[#141A18]">Live Crawl Endpoints:</span>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0B3B2E] underline hover:text-[#B8862D]"
            >
              /sitemap.xml
            </a>
            <span className="text-[#85918C]">·</span>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0B3B2E] underline hover:text-[#B8862D]"
            >
              /robots.txt
            </a>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-[#0B3B2E] px-6 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4 text-[#D4A84B]" />
            <span>{saving ? 'Saving Settings...' : 'Save All Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
