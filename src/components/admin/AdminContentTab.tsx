import {Edit3, Plus, Trash2, X} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {HeroSlide, ServiceItem, Testimonial} from '../../data/products';
import {ImageUploaderField} from './ImageUploaderField';

const EMPTY_SLIDE: HeroSlide = {
  id: '',
  kicker: '',
  headline: '',
  subtitle: '',
  image: '',
  fallbackImage: '/src/assets/images/hero_jalip_boutique_1797154200970.jpg',
  imageAlt: '',
  ctaLabel: 'Shop Now',
  ctaTo: '/shop',
  sortOrder: 10,
};

const EMPTY_SERVICE: ServiceItem = {
  id: '',
  number: '06.',
  title: '',
  iconName: 'Sparkles',
  description: '',
  highlights: [''],
  sortOrder: 10,
};

const EMPTY_TESTIMONIAL: Testimonial = {
  id: '',
  name: '',
  role: '',
  quote: '',
  sortOrder: 10,
};

export function AdminContentTab() {
  const {
    heroSlides,
    services,
    testimonials,
    settings,
    saveHeroSlide,
    deleteHeroSlide,
    saveService,
    deleteService,
    saveTestimonial,
    deleteTestimonial,
    saveSettings,
  } = useStore();

  const [subTab, setSubTab] = useState<'banners' | 'services' | 'testimonials' | 'marquee'>(
    'banners',
  );
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [editingTest, setEditingTest] = useState<Testimonial | null>(null);
  const [marqueeDraft, setMarqueeDraft] = useState(settings.marqueeItems ?? []);

  const handleSaveSlide = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;
    setBusy(true);
    setNotice('');
    try {
      await saveHeroSlide({
        ...editingSlide,
        fallbackImage: editingSlide.fallbackImage || editingSlide.image,
      });
      setEditingSlide(null);
      setNotice('Hero banner saved.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to save hero banner.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setBusy(true);
    setNotice('');
    try {
      await saveService({
        ...editingService,
        highlights: editingService.highlights.filter((h) => h.trim()),
      });
      setEditingService(null);
      setNotice('Service saved.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to save service.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingTest) return;
    setBusy(true);
    setNotice('');
    try {
      await saveTestimonial(editingTest);
      setEditingTest(null);
      setNotice('Testimonial saved.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to save testimonial.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMarquee = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      await saveSettings({
        ...settings,
        marqueeItems: marqueeDraft.filter((m) => m.label.trim()),
      });
      setNotice('Marquee ticker updated.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to save marquee.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B3B2E]/10 pb-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              {id: 'banners', label: `Hero Banners (${heroSlides.length})`},
              {id: 'marquee', label: 'Marquee Bar'},
              {id: 'services', label: `Services (${services.length})`},
              {id: 'testimonials', label: `Testimonials (${testimonials.length})`},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSubTab(tab.id);
                setNotice('');
                if (tab.id === 'marquee') {
                  setMarqueeDraft(settings.marqueeItems ?? []);
                }
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                subTab === tab.id
                  ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                  : 'border border-[#0B3B2E]/15 bg-white text-[#47544F] hover:bg-[#F2EDE3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {subTab === 'banners' && (
          <button
            type="button"
            onClick={() => setEditingSlide({...EMPTY_SLIDE, sortOrder: heroSlides.length + 1})}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#B8862D] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Hero Banner</span>
          </button>
        )}
        {subTab === 'services' && (
          <button
            type="button"
            onClick={() =>
              setEditingService({
                ...EMPTY_SERVICE,
                number: `0${services.length + 1}.`,
                sortOrder: services.length + 1,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-md bg-[#B8862D] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Service</span>
          </button>
        )}
        {subTab === 'testimonials' && (
          <button
            type="button"
            onClick={() => setEditingTest({...EMPTY_TESTIMONIAL, sortOrder: testimonials.length + 1})}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#B8862D] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Testimonial</span>
          </button>
        )}
      </div>

      {notice && (
        <div className="rounded-md border border-[#0B3B2E]/20 bg-[#F2EDE3] px-4 py-2.5 text-xs font-medium text-[#0B3B2E]">
          {notice}
        </div>
      )}

      {/* HERO BANNERS */}
      {subTab === 'banners' && (
        <div className="space-y-4">
          {editingSlide && (
            <form
              onSubmit={handleSaveSlide}
              className="rounded-lg border border-[#0B3B2E]/20 bg-white p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-[#0B3B2E]/10 pb-2.5">
                <h3 className="text-sm font-bold text-[#141A18]">
                  {editingSlide.id ? 'Edit Hero Slide' : 'New Hero Slide'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingSlide(null)}
                  className="p-1 text-[#55615C] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Kicker Label</label>
                  <input
                    type="text"
                    value={editingSlide.kicker}
                    onChange={(e) => setEditingSlide({...editingSlide, kicker: e.target.value})}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Headline *</label>
                  <input
                    type="text"
                    required
                    value={editingSlide.headline}
                    onChange={(e) => setEditingSlide({...editingSlide, headline: e.target.value})}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Subtitle *</label>
                <textarea
                  rows={2}
                  required
                  value={editingSlide.subtitle}
                  onChange={(e) => setEditingSlide({...editingSlide, subtitle: e.target.value})}
                  className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Button Text *</label>
                  <input
                    type="text"
                    required
                    value={editingSlide.ctaLabel}
                    onChange={(e) => setEditingSlide({...editingSlide, ctaLabel: e.target.value})}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Button Route *</label>
                  <input
                    type="text"
                    required
                    value={editingSlide.ctaTo}
                    onChange={(e) => setEditingSlide({...editingSlide, ctaTo: e.target.value})}
                    placeholder="/shop"
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={editingSlide.sortOrder ?? 1}
                    onChange={(e) =>
                      setEditingSlide({...editingSlide, sortOrder: Number(e.target.value)})
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans tabular-nums"
                  />
                </div>
              </div>
              <ImageUploaderField
                label="Banner Image *"
                value={editingSlide.image}
                onChange={(url) => setEditingSlide({...editingSlide, image: url})}
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSlide(null)}
                  className="rounded-md border border-[#0B3B2E]/20 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-md bg-[#0B3B2E] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {busy ? 'Saving...' : 'Save Banner'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {heroSlides.map((slide) => (
              <div
                key={slide.id}
                className="overflow-hidden rounded-lg border border-[#0B3B2E]/12 bg-white shadow-xs"
              >
                <img
                  src={slide.image}
                  alt={slide.headline}
                  referrerPolicy="no-referrer"
                  className="h-36 w-full object-cover bg-[#F2EDE3]"
                />
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase text-[#B8862D]">
                      {slide.kicker}
                    </p>
                    <p className="text-sm font-bold text-[#141A18] truncate">{slide.headline}</p>
                    <p className="text-xs text-[#55615C] line-clamp-2 mt-0.5">{slide.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingSlide(slide)}
                      className="rounded border border-[#0B3B2E]/20 p-1.5 text-[#0B3B2E] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteHeroSlide(slide.id);
                        setNotice('Hero banner removed.');
                      }}
                      className="rounded border border-red-200 p-1.5 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MARQUEE */}
      {subTab === 'marquee' && (
        <form
          onSubmit={handleSaveMarquee}
          className="rounded-lg border border-[#0B3B2E]/15 bg-white p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#141A18]">Auto-Moving Marquee Strip</h3>
              <p className="text-xs text-[#55615C]">
                Links displayed on the scrolling bar right below the homepage banner.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMarqueeDraft([...marqueeDraft, {label: '', to: '/shop'}])}
              className="rounded-md bg-[#B8862D] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              + Add Item
            </button>
          </div>
          <div className="space-y-2.5">
            {marqueeDraft.map((item, idx) => (
              <div key={idx} className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = [...marqueeDraft];
                    next[idx] = {...item, label: e.target.value};
                    setMarqueeDraft(next);
                  }}
                  placeholder="Label (e.g. Beauty & Creams)"
                  className="flex-1 min-w-[160px] rounded border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={item.to}
                  onChange={(e) => {
                    const next = [...marqueeDraft];
                    next[idx] = {...item, to: e.target.value};
                    setMarqueeDraft(next);
                  }}
                  placeholder="/shop?category=beauty-creams"
                  className="flex-1 min-w-[180px] rounded border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setMarqueeDraft(marqueeDraft.filter((_, i) => i !== idx))}
                  className="rounded border border-red-200 px-2.5 py-2 text-xs text-red-600 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-[#0B3B2E] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {busy ? 'Saving...' : 'Save Marquee Bar'}
            </button>
          </div>
        </form>
      )}

      {/* SERVICES */}
      {subTab === 'services' && (
        <div className="space-y-4">
          {editingService && (
            <form
              onSubmit={handleSaveService}
              className="rounded-lg border border-[#0B3B2E]/20 bg-white p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-[#0B3B2E]/10 pb-2.5">
                <h3 className="text-sm font-bold text-[#141A18]">
                  {editingService.id ? 'Edit Service' : 'New Service'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="p-1 text-[#55615C] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Number Label</label>
                  <input
                    type="text"
                    required
                    value={editingService.number}
                    onChange={(e) => setEditingService({...editingService, number: e.target.value})}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={editingService.title}
                    onChange={(e) => setEditingService({...editingService, title: e.target.value})}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Icon</label>
                  <select
                    value={editingService.iconName}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        iconName: e.target.value as ServiceItem['iconName'],
                      })
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  >
                    <option value="Sparkles">Sparkles (Beauty)</option>
                    <option value="Scissors">Scissors (Tailoring)</option>
                    <option value="Gift">Gift (Hampers)</option>
                    <option value="Truck">Truck (Delivery)</option>
                    <option value="PackageCheck">PackageCheck (Wholesale)</option>
                    <option value="Store">Store (Retail)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description *</label>
                <textarea
                  rows={2}
                  required
                  value={editingService.description}
                  onChange={(e) =>
                    setEditingService({...editingService, description: e.target.value})
                  }
                  className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">Bullet Highlights</label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingService({
                        ...editingService,
                        highlights: [...editingService.highlights, ''],
                      })
                    }
                    className="text-xs font-semibold text-[#0B3B2E] cursor-pointer"
                  >
                    + Add Point
                  </button>
                </div>
                {editingService.highlights.map((hl, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={hl}
                      onChange={(e) => {
                        const next = [...editingService.highlights];
                        next[idx] = e.target.value;
                        setEditingService({...editingService, highlights: next});
                      }}
                      className="flex-1 rounded border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingService({
                          ...editingService,
                          highlights: editingService.highlights.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-red-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="rounded-md border border-[#0B3B2E]/20 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-md bg-[#0B3B2E] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {busy ? 'Saving...' : 'Save Service'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="rounded-lg border border-[#0B3B2E]/12 bg-white p-4 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[#B8862D]">{srv.number}</span>
                  <h4 className="text-sm font-bold text-[#141A18]">{srv.title}</h4>
                  <p className="text-xs text-[#55615C] mt-1 line-clamp-2">{srv.description}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingService(srv)}
                    className="rounded border border-[#0B3B2E]/20 p-1.5 text-[#0B3B2E] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteService(srv.id);
                      setNotice('Service deleted.');
                    }}
                    className="rounded border border-red-200 p-1.5 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TESTIMONIALS */}
      {subTab === 'testimonials' && (
        <div className="space-y-4">
          {editingTest && (
            <form
              onSubmit={handleSaveTestimonial}
              className="rounded-lg border border-[#0B3B2E]/20 bg-white p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-[#0B3B2E]/10 pb-2.5">
                <h3 className="text-sm font-bold text-[#141A18]">
                  {editingTest.id ? 'Edit Testimonial' : 'Add Customer Testimonial'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingTest(null)}
                  className="p-1 text-[#55615C] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={editingTest.name}
                    onChange={(e) => setEditingTest({...editingTest, name: e.target.value})}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Role / Location *</label>
                  <input
                    type="text"
                    required
                    value={editingTest.role}
                    onChange={(e) => setEditingTest({...editingTest, role: e.target.value})}
                    placeholder="e.g. Boutique Owner, Toba Tek Singh"
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Review Quote *</label>
                <textarea
                  rows={3}
                  required
                  value={editingTest.quote}
                  onChange={(e) => setEditingTest({...editingTest, quote: e.target.value})}
                  className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTest(null)}
                  className="rounded-md border border-[#0B3B2E]/20 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-md bg-[#0B3B2E] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {busy ? 'Saving...' : 'Save Testimonial'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="rounded-lg border border-[#0B3B2E]/12 bg-white p-4 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#141A18]">{t.name}</p>
                  <p className="text-[11px] font-medium text-[#B8862D]">{t.role}</p>
                  <p className="text-xs text-[#55615C] mt-1.5 line-clamp-3">“{t.quote}”</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingTest(t)}
                    className="rounded border border-[#0B3B2E]/20 p-1.5 text-[#0B3B2E] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteTestimonial(t.id);
                      setNotice('Testimonial deleted.');
                    }}
                    className="rounded border border-red-200 p-1.5 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
