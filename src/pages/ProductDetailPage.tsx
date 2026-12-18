import {
  Check,
  Minus,
  Play,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {Breadcrumbs, buildBreadcrumbSchema} from '../components/Breadcrumbs';
import {DocumentMeta} from '../components/DocumentMeta';
import {ProductCard} from '../components/ProductCard';
import {WhatsAppGlyph} from '../components/SocialIcons';
import {useCart} from '../context/CartContext';
import {useStore} from '../context/StoreContext';
import {formatPKR, isVideoMedia} from '../data/products';
import {trackViewItem} from '../lib/analytics';

export function ProductDetailPage() {
  const {slug} = useParams<{slug: string}>();
  const {addToCart} = useCart();
  const {products, settings} = useStore();

  const product = products.find((p) => p.slug === slug);

  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'specs' | 'delivery'>('details');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedGalleryIdx(0);
      setSelectedVariantId(product.variants[0]?.id ?? 'std');
      setQuantity(1);
      setActiveTab('details');
      setAddedFeedback(false);
      trackViewItem({
        id: product.id,
        name: product.name,
        category: product.categoryLabel,
        price: product.price,
      });
    }
  }, [product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-24 text-center">
        <DocumentMeta
          title={`Product Not Found – ${settings.brandName}`}
          description={`The requested product could not be found in ${settings.brandName}.`}
          robots="noindex, nofollow"
        />
        <h1 className="text-3xl font-bold text-[#141A18]">Product Not Found</h1>
        <p className="mt-3 text-base text-[#55615C]">
          This product may have moved or been updated in our Main Bazaar catalog.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center rounded-md bg-[#0B3B2E] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] transition-colors"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const variants =
    product.variants.length > 0
      ? product.variants
      : [{id: 'std', label: product.unit || 'Standard', priceOffset: 0}];
  const activeVariant = variants.find((v) => v.id === selectedVariantId) ?? variants[0];
  const finalUnitPrice = Math.max(0, product.price + (activeVariant?.priceOffset ?? 0));
  const activeMedia = product.gallery?.[selectedGalleryIdx] ?? {
    src: product.image,
    alt: product.name,
    fallback: product.fallbackImage,
    mediaType: isVideoMedia(product.image) ? ('video' as const) : ('image' as const),
  };
  const activeIsVideo = isVideoMedia(activeMedia.src, activeMedia.mediaType);

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.featured))
    .slice(0, 4);

  const handleAddToBag = () => {
    addToCart(product, activeVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const cleanWa = settings.whatsappNumber.replace(/\D/g, '');
  const whatsappDirectUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Assalam-o-Alaikum ${settings.brandName}! I want to order:\nProduct: ${product.name}\nOption: ${activeVariant.label}\nQuantity: ${quantity}\nPrice: ${formatPKR(finalUnitPrice * quantity)}`,
  )}`;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const canonicalPath = `/product/${product.slug}`;
  const breadcrumbItems = [
    {label: 'Home', to: '/'},
    {label: 'Shop', to: '/shop'},
    {label: product.categoryLabel, to: `/shop/category/${product.category}`},
    ...(product.subcategory && product.subcategoryLabel
      ? [
          {
            label: product.subcategoryLabel,
            to: `/shop/category/${product.category}/${product.subcategory}`,
          },
        ]
      : []),
    {label: product.name},
  ];
  const productImages = Array.from(
    new Set(
      [product.image, ...(product.gallery || []).map((g) => g.src)].filter(
        (src) => typeof src === 'string' && src.trim().length > 0 && !isVideoMedia(src),
      ),
    ),
  );
  const seoDescription =
    product.shortDescription ||
    product.description ||
    `Buy ${product.name} (${product.categoryLabel}) at ${formatPKR(finalUnitPrice)} from ${product.shopSource}, ${settings.brandName} Tobah.`;

  const productSchema = [
    buildBreadcrumbSchema(breadcrumbItems, origin),
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: productImages,
      description: seoDescription,
      sku: product.id,
      category: product.categoryLabel,
      brand: {
        '@type': 'Brand',
        name: product.shopSource,
      },
      offers: {
        '@type': 'Offer',
        url: `${origin}${canonicalPath}`,
        priceCurrency: 'PKR',
        price: finalUnitPrice,
        availability:
          product.stockStatus === 'Out of Stock'
            ? 'https://schema.org/OutOfStock'
            : 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Store',
          name: settings.brandName,
        },
      },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <DocumentMeta
        title={`${product.name} – ${settings.brandName}`}
        description={seoDescription.slice(0, 160)}
        keywords={`${product.name}, ${product.categoryLabel}${product.subcategoryLabel ? `, ${product.subcategoryLabel}` : ''}, ${product.shopSource}, Jalip Online Mart, Tobah`}
        canonicalPath={canonicalPath}
        ogType="product"
        ogImage={productImages[0] || product.image}
        schema={productSchema}
      />

      {/* Breadcrumb Navigation */}
      <Breadcrumbs items={breadcrumbItems} className="mb-6 sm:mb-8" />

      {/* Main Two-Column Sticky Product Module */}
      <div className="grid grid-cols-1 gap-8 lg:gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="overflow-hidden rounded-lg border border-[#0B3B2E]/10 bg-[#F2EDE3] aspect-[4/3]">
            {activeIsVideo ? (
              <video
                src={activeMedia.src}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-contain bg-black"
              />
            ) : (
              <img
                src={activeMedia.src}
                alt={activeMedia.alt || `${product.name} – ${product.categoryLabel}`}
                title={product.name}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (activeMedia.fallback && e.currentTarget.src !== activeMedia.fallback) {
                    e.currentTarget.src = activeMedia.fallback;
                  }
                }}
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
              />
            )}
          </div>

          {product.gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.gallery.map((media, idx) => {
                const thumbIsVideo = isVideoMedia(media.src, media.mediaType);
                return (
                  <button
                    key={`${media.src}-${idx}`}
                    type="button"
                    onClick={() => setSelectedGalleryIdx(idx)}
                    aria-label={`View ${thumbIsVideo ? 'video' : 'image'} ${idx + 1} for ${product.name}`}
                    className={`relative overflow-hidden rounded-md border aspect-[4/3] bg-[#F2EDE3] transition-all cursor-pointer ${
                      idx === selectedGalleryIdx
                        ? 'border-[#0B3B2E] ring-2 ring-[#0B3B2E]/25'
                        : 'border-[#0B3B2E]/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {thumbIsVideo ? (
                      <>
                        <video
                          src={media.src}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover bg-black"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#0B3B2E] shadow-xs">
                            <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                          </span>
                        </span>
                      </>
                    ) : (
                      <img
                        src={media.src}
                        alt={media.alt || `${product.name} view ${idx + 1}`}
                        title={`${product.name} (${idx + 1})`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          if (media.fallback && e.currentTarget.src !== media.fallback) {
                            e.currentTarget.src = media.fallback;
                          }
                        }}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#55615C]">
            <span className="font-semibold uppercase tracking-wider text-[#B8862D]">
              {product.subcategoryLabel
                ? `${product.categoryLabel} · ${product.subcategoryLabel}`
                : product.categoryLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{product.shopSource}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#0B3B2E]">{product.stockStatus}</span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#141A18] leading-tight">
              {product.name}
            </h1>
            {product.shortDescription && (
              <p className="mt-3 text-base leading-relaxed text-[#47544F]">
                {product.shortDescription}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-3 border-y border-[#0B3B2E]/10 py-4">
            <span className="font-sans text-2xl sm:text-3xl font-bold tabular-nums text-[#0B3B2E]">
              {formatPKR(finalUnitPrice)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > finalUnitPrice && (
              <span className="font-sans text-base tabular-nums text-[#85918C] line-through">
                {formatPKR(product.compareAtPrice)}
              </span>
            )}
            <span className="text-xs font-medium text-[#55615C]">({product.unit})</span>
          </div>

          {/* Variant Selector */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47544F]">
              Select Option
            </label>
            <div className="flex flex-wrap gap-2.5">
              {variants.map((variant) => {
                const selected = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`rounded-md px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#0B3B2E] text-[#FAF8F4] shadow-xs'
                        : 'border border-[#0B3B2E]/20 bg-white text-[#141A18] hover:border-[#0B3B2E]/45'
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Primary Purchase Buttons */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <div className="inline-flex items-center rounded-md border border-[#0B3B2E]/20 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-[#141A18] hover:bg-[#F2EDE3] transition-colors cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-sans text-sm font-bold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="p-3 text-[#141A18] hover:bg-[#F2EDE3] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToBag}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 rounded-md bg-[#0B3B2E] px-5 py-3.5 text-sm font-semibold text-[#FAF8F4] shadow-sm transition-all duration-200 hover:bg-[#135342] cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4 text-[#D4A84B]" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4 text-[#D4A84B]" />
                    <span>Add to Bag · {formatPKR(finalUnitPrice * quantity)}</span>
                  </>
                )}
              </button>
            </div>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-md border border-[#25D366]/60 bg-[#25D366]/10 px-6 py-3 text-sm font-semibold text-[#0B3B2E] transition-colors hover:bg-[#25D366]/20"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#25D366]">
                <WhatsAppGlyph className="h-3.5 w-3.5" />
              </span>
              <span>Order Instantly via WhatsApp</span>
            </a>
          </div>

          {/* Fulfillment Assurances */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg border border-[#0B3B2E]/10 bg-white p-4">
            <div className="flex items-start gap-3">
              <Truck className="h-5 w-5 text-[#0B3B2E] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#141A18]">Tobah &amp; Nationwide COD</p>
                <p className="text-xs text-[#55615C] mt-0.5">
                  Same-day dispatch in Tobah; 2–4 days nationwide.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-[#0B3B2E] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#141A18]">Main Bazaar Guarantee</p>
                <p className="text-xs text-[#55615C] mt-0.5">
                  Sealed authentic stock from {product.shopSource}.
                </p>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="pt-2">
            <div className="flex border-b border-[#0B3B2E]/15 gap-6">
              {(
                [
                  {id: 'details', label: 'Description'},
                  {id: 'specs', label: 'Specifications'},
                  {id: 'delivery', label: 'Store & Delivery'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-[#0B3B2E] text-[#0B3B2E]'
                      : 'border-transparent text-[#55615C] hover:text-[#141A18]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="pt-5 text-sm leading-relaxed text-[#47544F]">
              {activeTab === 'details' && (
                <div className="space-y-4">
                  {product.description && <p>{product.description}</p>}
                  <ul className="space-y-2">
                    {product.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="h-4 w-4 text-[#B8862D] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === 'specs' && (
                <dl className="divide-y divide-[#0B3B2E]/10 rounded-lg border border-[#0B3B2E]/10 bg-white">
                  {product.specifications.map((spec) => (
                    <div
                      key={spec.label}
                      className="grid grid-cols-2 gap-4 px-4 py-3 text-xs sm:text-sm"
                    >
                      <dt className="font-medium text-[#55615C]">{spec.label}</dt>
                      <dd className="font-semibold text-[#141A18]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {activeTab === 'delivery' && (
                <div className="space-y-2.5">
                  <p>
                    Available for direct counter pickup at{' '}
                    <strong className="text-[#141A18]">
                      Raja Lace &amp; General Store / Jalip Traders, {settings.shortAddress}
                    </strong>
                    .
                  </p>
                  <p>
                    Orders placed before 5:00 PM qualify for same-day local rider delivery in Tobah.
                    Complimentary local delivery on orders above{' '}
                    {formatPKR(settings.freeTobaThreshold)}.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products (2-column mobile grid) */}
      <section className="mt-16 border-t border-[#0B3B2E]/10 pt-12">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#141A18]">You May Also Need</h2>
          <Link
            to="/shop"
            className="text-sm font-semibold text-[#0B3B2E] hover:text-[#B8862D] transition-colors"
          >
            Browse All
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
