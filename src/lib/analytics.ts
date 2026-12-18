declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackPageView(path: string, title?: string) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
    page_location: window.location.href,
  });
}

export function trackViewItem(item: {
  id: string;
  name: string;
  category: string;
  price: number;
}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'view_item', {
    currency: 'PKR',
    value: item.price,
    items: [
      {
        item_id: item.id,
        item_name: item.name,
        item_category: item.category,
        price: item.price,
      },
    ],
  });
}

export function trackAddToCart(item: {
  id: string;
  name: string;
  category: string;
  variant: string;
  price: number;
  quantity: number;
}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'add_to_cart', {
    currency: 'PKR',
    value: item.price * item.quantity,
    items: [
      {
        item_id: item.id,
        item_name: item.name,
        item_category: item.category,
        item_variant: item.variant,
        price: item.price,
        quantity: item.quantity,
      },
    ],
  });
}

export function trackBeginCheckout(totalValue: number, itemCount: number) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'begin_checkout', {
    currency: 'PKR',
    value: totalValue,
    items_count: itemCount,
  });
}

export function trackPurchase(order: {
  orderNumber: string;
  total: number;
  deliveryFee: number;
  items: Array<{productId: string; name: string; variantLabel: string; unitPrice: number; quantity: number}>;
}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'purchase', {
    transaction_id: order.orderNumber,
    currency: 'PKR',
    value: order.total,
    shipping: order.deliveryFee,
    items: order.items.map((it) => ({
      item_id: it.productId,
      item_name: it.name,
      item_variant: it.variantLabel,
      price: it.unitPrice,
      quantity: it.quantity,
    })),
  });
}

export function trackGenerateLead(source: string) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'generate_lead', {
    lead_source: source,
  });
}
