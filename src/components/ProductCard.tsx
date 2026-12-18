import {Package, Play, ShoppingBag} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {useCart} from '../context/CartContext';
import {formatPKR, isVideoMedia, Product} from '../data/products';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({product}: ProductCardProps) {
  const {addToCart} = useCart();
  const [imgSrc, setImgSrc] = useState(product.image);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgSrc(product.image);
    setImgFailed(false);
  }, [product.image]);

  const defaultVariant = product.variants[0] ?? {
    id: 'std',
    label: product.unit || 'Standard',
    priceOffset: 0,
  };
  const coverIsVideo = isVideoMedia(imgSrc);
  const hasVideoInGallery = (product.gallery || []).some((g) =>
    isVideoMedia(g.src, g.mediaType),
  );

  const handleImgError = () => {
    if (product.fallbackImage && imgSrc !== product.fallbackImage) {
      setImgSrc(product.fallbackImage);
    } else {
      setImgFailed(true);
    }
  };

  return (
    <article className="perspective-card h-full min-w-0">
      <div className="card-3d-inner flex h-full flex-col overflow-hidden rounded-lg border border-[#0B3B2E]/10 bg-white shadow-[0_2px_10px_rgba(11,59,46,0.04)] hover:shadow-[0_14px_30px_rgba(11,59,46,0.1)]">
        {/* Product Media Link -> Dedicated Product Page */}
        <Link
          to={`/product/${product.slug}`}
          className="group relative block aspect-[4/3] w-full overflow-hidden bg-[#F2EDE3]"
        >
          {coverIsVideo ? (
            <video
              src={imgSrc}
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover bg-black"
            />
          ) : !imgFailed ? (
            <img
              src={imgSrc}
              alt={`${product.name} – ${product.categoryLabel}`}
              title={product.name}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={handleImgError}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F2EDE3] to-[#E4DDD0] p-4 text-center">
              <Package className="h-7 w-7 text-[#0B3B2E]/50 mb-1.5" />
              <span className="text-[11px] font-medium text-[#55615C] line-clamp-2">
                {product.name}
              </span>
            </div>
          )}

          {hasVideoInGallery && (
            <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-[#0B3B2E]/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#FAF8F4] shadow-xs">
              <Play className="h-2.5 w-2.5 fill-current" />
              <span>Video</span>
            </span>
          )}
        </Link>

        {/* Card Content - Compact & Balanced for Mobile 2-Column Grids */}
        <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-[#55615C] truncate">
              <span className="font-semibold uppercase tracking-wider text-[#B8862D] truncate">
                {product.subcategoryLabel
                  ? `${product.categoryLabel} · ${product.subcategoryLabel}`
                  : product.categoryLabel}
              </span>
            </div>

            <Link to={`/product/${product.slug}`} className="mt-1 sm:mt-1.5 block group">
              <h3 className="text-xs sm:text-sm md:text-base font-semibold leading-snug text-[#141A18] group-hover:text-[#0B3B2E] transition-colors line-clamp-2">
                {product.name}
              </h3>
            </Link>

            {product.shortDescription && (
              <p className="mt-1 hidden sm:line-clamp-2 text-xs text-[#55615C]">
                {product.shortDescription}
              </p>
            )}
          </div>

          <div className="mt-3 pt-2.5 sm:mt-4 sm:pt-3 border-t border-[#0B3B2E]/8 flex items-center justify-between gap-2">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5 min-w-0">
              <span className="font-sans text-sm sm:text-base font-bold tabular-nums text-[#0B3B2E] truncate">
                {formatPKR(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="font-sans text-[10px] sm:text-xs tabular-nums text-[#85918C] line-through">
                  {formatPKR(product.compareAtPrice)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => addToCart(product, defaultVariant, 1)}
              aria-label={`Add ${product.name} to bag`}
              className="inline-flex items-center gap-1 rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold text-[#0B3B2E] transition-colors hover:bg-[#0B3B2E] hover:text-[#FAF8F4] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
