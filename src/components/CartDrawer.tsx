import {Minus, Plus, ShoppingBag, Trash2, X, ArrowRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useCart} from '../context/CartContext';
import {useStore} from '../context/StoreContext';
import {formatPKR} from '../data/products';

export function CartDrawer() {
  const {items, isDrawerOpen, closeDrawer, updateQuantity, removeItem, subtotal, totalItems} =
    useCart();
  const {settings} = useStore();

  if (!isDrawerOpen) return null;

  const freeShippingThreshold = settings.freeTobaThreshold;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const cleanWa = settings.whatsappNumber.replace(/\D/g, '');

  const buildWhatsAppOrder = () => {
    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.variantLabel}) x${item.quantity} = ${formatPKR(item.unitPrice * item.quantity)}`,
    );
    const text = `Assalam-o-Alaikum ${settings.brandName}!\nI would like to order:\n${lines.join('\n')}\n\nSubtotal: ${formatPKR(subtotal)}`;
    return `https://wa.me/${cleanWa}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <button
        type="button"
        aria-label="Close shopping bag"
        onClick={closeDrawer}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] cursor-pointer"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F4] shadow-2xl border-l border-[#0B3B2E]/15">
        <div className="flex items-center justify-between border-b border-[#0B3B2E]/10 px-6 py-4 bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#0B3B2E]" />
            <h2 className="text-lg font-semibold text-[#141A18]">
              Shopping Bag{' '}
              <span className="font-sans text-sm font-bold tabular-nums text-[#55615C]">
                ({totalItems})
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close bag"
            className="rounded-md p-2 text-[#55615C] hover:bg-[#F2EDE3] hover:text-[#141A18] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#0B3B2E]/10 bg-[#F2EDE3]/70 px-6 py-3 text-xs text-[#141A18]">
          {remaining === 0 ? (
            <p className="font-medium text-[#0B3B2E]">
              Complimentary Tobah City delivery unlocked on this order.
            </p>
          ) : (
            <p>
              Add <span className="font-sans font-bold tabular-nums">{formatPKR(remaining)}</span>{' '}
              more for complimentary Tobah City delivery.
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-[#F2EDE3] text-[#0B3B2E]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-[#141A18]">Your bag is empty</h3>
              <p className="mt-1.5 text-sm text-[#55615C] max-w-xs">
                Browse our beauty creams, cosmetics, baby care, hosiery, and bridal laces.
              </p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#0B3B2E] px-5 py-2.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] transition-colors"
              >
                Browse Catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 rounded-lg border border-[#0B3B2E]/10 bg-white p-3.5"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={closeDrawer}
                  className="h-20 w-24 shrink-0 overflow-hidden rounded-md bg-[#F2EDE3]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (item.fallbackImage && e.currentTarget.src !== item.fallbackImage) {
                        e.currentTarget.src = item.fallbackImage;
                      }
                    }}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-sm font-semibold text-[#141A18] hover:text-[#0B3B2E] line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#78847F] hover:text-red-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-[#55615C]">{item.variantLabel}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-md border border-[#0B3B2E]/15 bg-[#FAF8F4]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#141A18] hover:bg-[#F2EDE3] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-sans font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#141A18] hover:bg-[#F2EDE3] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="font-sans text-sm font-bold tabular-nums text-[#0B3B2E]">
                      {formatPKR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#0B3B2E]/10 bg-white px-6 py-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#55615C]">Subtotal</span>
              <span className="font-sans text-base font-bold tabular-nums text-[#141A18]">
                {formatPKR(subtotal)}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B3B2E] px-4 py-2.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] transition-colors"
              >
                Checkout (COD)
              </Link>
              <a
                href={buildWhatsAppOrder()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#0B3B2E]/25 bg-[#FAF8F4] px-4 py-2.5 text-sm font-semibold text-[#0B3B2E] hover:bg-[#F2EDE3] transition-colors"
              >
                Order via WhatsApp
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
