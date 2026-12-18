import {CheckCircle2, ShieldCheck, ShoppingBag, Truck} from 'lucide-react';
import {FormEvent, useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {DocumentMeta} from '../components/DocumentMeta';
import {useCart} from '../context/CartContext';
import {useStore} from '../context/StoreContext';
import {formatPKR} from '../data/products';
import {trackBeginCheckout, trackPurchase} from '../lib/analytics';

interface ConfirmedOrder {
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  total: number;
  itemsSummary: string[];
}

export function CheckoutPage() {
  const {items, subtotal, clearCart} = useCart();
  const {settings, submitOrder} = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Tobah');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  const isLocalCity = city.trim().toLowerCase().includes('tobah') || city.trim().toLowerCase().includes('toba');
  const deliveryFee =
    subtotal === 0
      ? 0
      : isLocalCity && subtotal >= settings.freeTobaThreshold
        ? 0
        : isLocalCity
          ? settings.tobaDeliveryFee
          : settings.nationwideDeliveryFee;
  const grandTotal = subtotal + deliveryFee;
  const cleanWa = settings.whatsappNumber.replace(/\D/g, '');

  useEffect(() => {
    if (items.length > 0 && !confirmedOrder) {
      trackBeginCheckout(grandTotal, items.reduce((sum, i) => sum + i.quantity, 0));
    }
  }, [items.length]);

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !customerName.trim() || !phone.trim() || !address.trim()) return;

    setSubmitting(true);
    setSubmitError('');

    const orderNumber = `JM-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderItems = items.map((item) => ({
      productId: item.productId,
      name: item.name,
      variantLabel: item.variantLabel,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    }));
    const itemsSummary = items.map(
      (item) =>
        `${item.name} (${item.variantLabel}) x${item.quantity} — ${formatPKR(item.unitPrice * item.quantity)}`,
    );

    try {
      await submitOrder({
        orderNumber,
        customerName,
        phone,
        city,
        address,
        notes,
        items: orderItems,
        subtotal,
        deliveryFee,
        total: grandTotal,
      });

      trackPurchase({
        orderNumber,
        total: grandTotal,
        deliveryFee,
        items: orderItems,
      });

      setConfirmedOrder({
        orderNumber,
        customerName,
        phone,
        city,
        address,
        total: grandTotal,
        itemsSummary,
      });
      clearCart();
    } catch {
      setSubmitError(
        'Could not submit order to server right now. Please check your details or order directly via WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waText = encodeURIComponent(
      `Order #${confirmedOrder.orderNumber} Confirmed\nName: ${confirmedOrder.customerName}\nPhone: ${confirmedOrder.phone}\nAddress: ${confirmedOrder.address}, ${confirmedOrder.city}\n\nItems:\n${confirmedOrder.itemsSummary.join('\n')}\n\nTotal (COD): ${formatPKR(confirmedOrder.total)}`,
    );

    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-16">
        <DocumentMeta
          title={`Order #${confirmedOrder.orderNumber} Confirmed – ${settings.brandName}`}
          description={`Your Cash on Delivery order at ${settings.brandName} is confirmed.`}
          robots="noindex, nofollow"
          canonicalPath="/checkout"
        />
        <div className="rounded-lg border border-[#0B3B2E]/15 bg-white p-8 shadow-sm">
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#0B3B2E]" />
            <p className="mt-3 font-sans text-xs font-semibold uppercase tracking-widest text-[#B8862D]">
              Cash on Delivery
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#141A18]">
              Order #{confirmedOrder.orderNumber} Confirmed
            </h1>
            <p className="mt-2 text-sm text-[#55615C]">
              Saved &amp; preparing your parcel at {settings.brandName}, Main Bazaar, Tobah.
            </p>
          </div>

          <div className="mt-8 space-y-4 border-t border-[#0B3B2E]/10 pt-6 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#55615C]">Recipient</p>
                <p className="font-semibold text-[#141A18]">{confirmedOrder.customerName}</p>
                <p className="font-sans font-semibold tabular-nums text-xs text-[#47544F]">
                  {confirmedOrder.phone}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#55615C]">Delivery Destination</p>
                <p className="font-semibold text-[#141A18]">{confirmedOrder.city}</p>
                <p className="text-xs text-[#47544F]">{confirmedOrder.address}</p>
              </div>
            </div>

            <div className="rounded-md bg-[#FAF8F4] p-4 space-y-2 border border-[#0B3B2E]/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#55615C]">
                Order Receipt
              </p>
              {confirmedOrder.itemsSummary.map((line) => (
                <p key={line} className="text-xs sm:text-sm text-[#141A18]">
                  {line}
                </p>
              ))}
              <div className="flex items-center justify-between border-t border-[#0B3B2E]/10 pt-2.5 font-semibold text-[#0B3B2E]">
                <span>Total Payable (COD)</span>
                <span className="font-sans font-semibold tabular-nums">
                  {formatPKR(confirmedOrder.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/${cleanWa}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Send Receipt on WhatsApp
            </a>
            <Link
              to="/shop"
              className="rounded-md bg-[#0B3B2E] px-5 py-2.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <DocumentMeta
        title={`Checkout – ${settings.brandName}`}
        description={`Complete your Cash on Delivery order at ${settings.brandName}.`}
        robots="noindex, nofollow"
        canonicalPath="/checkout"
      />

      <h1 className="text-3xl sm:text-4xl font-bold text-[#141A18]">Cash on Delivery Checkout</h1>
      <p className="mt-2 text-sm text-[#55615C]">
        Pay in cash when your order arrives from Main Bazaar, Tobah.
      </p>

      {items.length === 0 ? (
        <div className="mt-10 rounded-lg border border-[#0B3B2E]/12 bg-white p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#0B3B2E]/50" />
          <h2 className="mt-4 text-xl font-bold text-[#141A18]">Your shopping bag is empty</h2>
          <p className="mt-2 text-sm text-[#55615C]">
            Add beauty creams, cosmetics, baby care, or bridal laces before checking out.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-md bg-[#0B3B2E] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342]"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Customer Verification Form */}
          <form
            onSubmit={handlePlaceOrder}
            className="lg:col-span-7 space-y-5 rounded-lg border border-[#0B3B2E]/12 bg-white p-6 sm:p-8"
          >
            <h2 className="text-xl font-bold text-[#141A18]">Delivery Details</h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="co-name" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  minLength={2}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Recipient full name"
                  className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="co-phone" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                  Mobile Number
                </label>
                <input
                  id="co-phone"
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
              <label htmlFor="co-city" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                City / Tehsil
              </label>
              <input
                id="co-city"
                type="text"
                required
                minLength={2}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="co-address" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                Complete Street Address &amp; Landmark
              </label>
              <textarea
                id="co-address"
                rows={3}
                required
                minLength={5}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / Shop number, Mohalla / Street, nearby landmark"
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="co-notes" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                Order Note (Optional)
              </label>
              <input
                id="co-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gift wrap note or preferred delivery time"
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 rounded-md bg-[#F2EDE3] p-4 text-xs text-[#141A18]">
              <ShieldCheck className="h-5 w-5 text-[#0B3B2E] shrink-0" />
              <span>
                Payment Method: <strong>Cash on Delivery (COD)</strong> — Verify your parcel upon
                arrival.
              </span>
            </div>

            {submitError && (
              <p className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-[#0B3B2E] px-6 py-3.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Confirming Order...' : `Confirm COD Order · ${formatPKR(grandTotal)}`}
            </button>
          </form>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-5">
            <div className="rounded-lg border border-[#0B3B2E]/12 bg-white p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#141A18]">Order Summary</h2>

              <div className="divide-y divide-[#0B3B2E]/10">
                {items.map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#141A18] truncate">{item.name}</p>
                      <p className="text-xs text-[#55615C]">
                        {item.variantLabel} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono font-semibold tabular-nums text-[#0B3B2E] shrink-0">
                      {formatPKR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-[#0B3B2E]/10 pt-4 text-sm">
                <div className="flex justify-between text-[#55615C]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-[#141A18]">
                    {formatPKR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#55615C]">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-[#0B3B2E]" />
                    <span>Delivery ({city || 'Standard'})</span>
                  </span>
                  <span className="font-mono tabular-nums text-[#141A18]">
                    {deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#0B3B2E]/10 pt-3 text-base font-bold text-[#0B3B2E]">
                  <span>Total (PKR)</span>
                  <span className="font-mono tabular-nums">{formatPKR(grandTotal)}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
