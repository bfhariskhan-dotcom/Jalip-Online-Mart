export type CategoryId = string;

export interface ProductVariant {
  id: string;
  label: string;
  priceOffset?: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  subcategory?: string;
  subcategoryLabel?: string;
  shopSource: 'Jalip Traders' | 'Raja Lace & General Store';
  price: number;
  compareAtPrice?: number;
  unit: string;
  image: string;
  fallbackImage: string;
  gallery: {src: string; alt: string; fallback: string; mediaType?: 'image' | 'video'}[];
  shortDescription: string;
  description: string;
  highlights: string[];
  specifications: {label: string; value: string}[];
  variants: ProductVariant[];
  stockStatus: 'In Stock' | 'Best Seller' | 'Fresh Stock' | 'Out of Stock';
  featured?: boolean;
  sortOrder?: number;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  headline: string;
  subtitle: string;
  image: string;
  fallbackImage: string;
  imageAlt: string;
  ctaLabel: string;
  ctaTo: string;
  sortOrder?: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  sortOrder?: number;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  iconName: 'Sparkles' | 'Scissors' | 'Gift' | 'Truck' | 'PackageCheck' | 'Store';
  description: string;
  highlights: string[];
  sortOrder?: number;
}

export interface MarqueeItem {
  label: string;
  to: string;
}

export interface StoreSettings {
  brandName: string;
  address: string;
  shortAddress: string;
  phoneDisplay: string;
  whatsappNumber: string;
  hours: string;
  facebookUrl: string;
  tiktokUrl: string;
  freeTobaThreshold: number;
  tobaDeliveryFee: number;
  nationwideDeliveryFee: number;
  aboutHeadline: string;
  aboutBodyOne: string;
  aboutBodyTwo: string;
  aboutImage?: string;
  jalipTradersNote: string;
  rajaLaceNote: string;
  marqueeItems: MarqueeItem[];
  ga4MeasurementId?: string;
  googleSiteVerification?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Cancelled';

export interface OrderLineItem {
  productId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt?: unknown;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Resolved';

export interface InquiryRecord {
  id: string;
  source: 'Home' | 'Contact' | 'Services';
  name: string;
  phone: string;
  subject?: string;
  message: string;
  status: InquiryStatus;
  createdAt?: unknown;
}

export const STORE_INFO = {
  brandName: 'Jalip Online Mart',
  sisterShops: ['Jalip Traders', 'Raja Lace & General Store'],
  address: 'Near Karoli Chowk, Main Bazaar, Tobah',
  shortAddress: 'Near Karoli Chowk, Main Bazaar, Tobah',
  phoneDisplay: '0345-5288176',
  phoneHref: 'tel:+923455288176',
  whatsappNumber: '923455288176',
  whatsappHref: 'https://wa.me/923455288176',
  hours: 'Sat – Thu: 9:30 AM – 9:30 PM | Fri: 2:30 PM – 9:30 PM',
  socials: {
    facebook: 'https://www.facebook.com/share/1CPBDEAQkG/',
    tiktok: 'https://www.tiktok.com/@rajaghulamullahja?_r=1&_t=ZS-9CBnWp1yrw4',
  },
};

export const DEFAULT_SETTINGS: StoreSettings = {
  brandName: 'Jalip Online Mart',
  address: 'Near Karoli Chowk, Main Bazaar, Tobah',
  shortAddress: 'Near Karoli Chowk, Main Bazaar, Tobah',
  phoneDisplay: '0345-5288176',
  whatsappNumber: '923455288176',
  hours: 'Sat – Thu: 9:30 AM – 9:30 PM | Fri: 2:30 PM – 9:30 PM',
  facebookUrl: 'https://www.facebook.com/share/1CPBDEAQkG/',
  tiktokUrl: 'https://www.tiktok.com/@rajaghulamullahja?_r=1&_t=ZS-9CBnWp1yrw4',
  freeTobaThreshold: 3000,
  tobaDeliveryFee: 150,
  nationwideDeliveryFee: 250,
  aboutHeadline: 'Uniting Jalip Traders & Raja Lace Under One Trusted Name',
  aboutBodyOne:
    'Customers across Tobah know our family counters firsthand: Jalip Traders for genuine beauty creams, skincare, cosmetics, and general merchandise, and Raja Lace & General Store near Karoli Chowk for bridal laces, tailoring materials, baby care, and hosiery gifts.',
  aboutBodyTwo:
    'By launching Jalip Online Mart, we made it effortless for families and boutiques to inspect products, confirm fair market prices in PKR, and place Cash on Delivery or WhatsApp orders from home.',
  aboutImage:
    'https://images.pexels.com/photos/16211537/pexels-photo-16211537.jpeg?auto=compress&cs=tinysrgb&w=1200',
  jalipTradersNote:
    'Beauty creams, serums, color cosmetics, daily general store staples, and curated gift hampers.',
  rajaLaceNote:
    'Bridal zari laces, tailoring trims, threads, baby essentials, and combed cotton hosiery.',
  marqueeItems: [
    {label: 'Beauty & Creams', to: '/shop/category/beauty-creams'},
    {label: 'Cosmetics', to: '/shop/category/cosmetics'},
    {label: 'Baby Care', to: '/shop/category/baby-care'},
    {label: 'Hosiery & Gifts', to: '/shop/category/hosiery-gifts'},
    {label: 'Tailoring & Lace', to: '/shop/category/tailoring-lace'},
    {label: 'General Store', to: '/shop/category/general-store'},
    {label: 'Jalip Traders Tobah', to: '/about'},
    {label: 'Raja Lace Near Karoli Chowk', to: '/contact'},
  ],
  ga4MeasurementId: 'G-9WBZG7Q2F5',
  googleSiteVerification: '',
  seoTitle: 'Jalip Online Mart – Beauty, Cosmetics, Lace & General Store',
  seoDescription:
    'Shop authentic beauty creams, cosmetics, baby care, hosiery, gift sets, and tailoring laces from Jalip Traders & Raja Lace, Main Bazaar Tobah.',
};

const LOCAL_FALLBACKS = {
  heroBoutique: '/src/assets/images/hero_jalip_boutique_1797154200970.jpg',
  heroLace: '/src/assets/images/hero_lace_tailoring_1797154200061.jpg',
  beautyCream: '/src/assets/images/prod_beauty_cream_1797154200057.jpg',
  cosmeticsKit: '/src/assets/images/prod_cosmetics_kit_1797154201270.jpg',
  babyCare: '/src/assets/images/prod_baby_care_1797154202682.jpg',
  hosieryGift: '/src/assets/images/prod_hosiery_gift_1797154202751.jpg',
};

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  summary: string;
  image: string;
  fallbackImage: string;
  parentId?: string;
  sortOrder?: number;
}

export function isVideoMedia(url?: string, explicitType?: 'image' | 'video'): boolean {
  if (explicitType === 'video') return true;
  if (!url) return false;
  const clean = url.split('?')[0].toLowerCase();
  return /\.(mp4|webm|mov|m4v|ogg)$/.test(clean) || url.includes('/videos/');
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'all',
    label: 'All Products',
    summary: 'Complete everyday store catalog from Jalip Traders & Raja Lace',
    image: 'https://images.pexels.com/photos/16211537/pexels-photo-16211537.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackImage: LOCAL_FALLBACKS.heroBoutique,
  },
  {
    id: 'beauty-creams',
    label: 'Beauty & Creams',
    summary: 'Daily beauty creams, cold creams, lotions, face wash & serums',
    image: 'https://images.pexels.com/photos/34544440/pexels-photo-34544440/free-photo-of-luxurious-cream-jar-with-elegant-packaging.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackImage: LOCAL_FALLBACKS.beautyCream,
  },
  {
    id: 'cosmetics',
    label: 'Cosmetics',
    summary: 'Lipsticks, compact powders, kajal, foundations & makeup kits',
    image: 'https://images.pexels.com/photos/4889720/pexels-photo-4889720.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackImage: LOCAL_FALLBACKS.cosmeticsKit,
  },
  {
    id: 'baby-care',
    label: 'Baby Care',
    summary: 'Baby lotions, powders, feeding bottles, wipes & baby wear',
    image: 'https://images.pexels.com/photos/7282619/pexels-photo-7282619.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackImage: LOCAL_FALLBACKS.babyCare,
  },
  {
    id: 'hosiery-gifts',
    label: 'Hosiery & Gifts',
    summary: 'Cotton socks, undergarments, winter wear & ready gift boxes',
    image: 'https://images.pexels.com/photos/6087540/pexels-photo-6087540.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackImage: LOCAL_FALLBACKS.hosieryGift,
  },
  {
    id: 'tailoring-lace',
    label: 'Tailoring & Lace',
    summary: 'Zari bridal laces, shuttle trims, threads, buttons & scissors',
    image: 'https://images.pexels.com/photos/7723564/pexels-photo-7723564.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackImage: LOCAL_FALLBACKS.heroLace,
  },
  {
    id: 'general-store',
    label: 'General Store',
    summary: 'Bath soaps, hair oils, shampoos, body sprays & daily staples',
    image: 'https://images.pexels.com/photos/13068364/pexels-photo-13068364.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackImage: LOCAL_FALLBACKS.heroBoutique,
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-mart',
    kicker: 'Jalip Traders · Raja Lace & General Store',
    headline: 'Inside Main Bazaar’s Complete Daily Mart',
    subtitle:
      'Shelves stocked floor-to-ceiling with beauty creams, makeup, baby care, hosiery, and daily general store items at honest Tobah prices.',
    image: 'https://images.pexels.com/photos/16211537/pexels-photo-16211537.jpeg?auto=compress&cs=tinysrgb&w=1600',
    fallbackImage: LOCAL_FALLBACKS.heroBoutique,
    imageAlt: 'Inside view of stocked retail shelves and aisles in store',
    ctaLabel: 'Shop All Products',
    ctaTo: '/shop',
  },
  {
    id: 'slide-cosmetics',
    kicker: 'Beauty & Cosmetics Wing',
    headline: 'Cosmetics Aisle, Skincare & Glow Creams',
    subtitle:
      'Fresh shelves of original glow creams, lipsticks, compact powders, kajal, face washes, and skincare stocked weekly.',
    image: 'https://images.pexels.com/photos/2235339/pexels-photo-2235339.jpeg?auto=compress&cs=tinysrgb&w=1600',
    fallbackImage: LOCAL_FALLBACKS.cosmeticsKit,
    imageAlt: 'Inside view of retail cosmetics shelves filled with beauty products',
    ctaLabel: 'Browse Cosmetics',
    ctaTo: '/shop?category=cosmetics',
  },
  {
    id: 'slide-lace',
    kicker: 'Raja Lace & Tailoring Counter',
    headline: 'Inside Our Lace & Tailor Supply Shop',
    subtitle:
      'Bridal zari borders, cotton shuttle laces, silk thread spools, buttons, and complete tailoring materials near Karoli Chowk, Tobah.',
    image: 'https://live.staticflickr.com/7169/6734290475_050bc5d537_b.jpg',
    fallbackImage: LOCAL_FALLBACKS.heroLace,
    imageAlt: 'Inside view of traditional bazaar lace and tailoring trim shop shelves',
    ctaLabel: 'Shop Tailoring & Lace',
    ctaTo: '/shop?category=tailoring-lace',
  },
];

export const PRODUCTS: Product[] = [];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't-1',
    name: 'Sanaullah Khan',
    role: 'Master Tailor, Main Bazaar Tobah',
    quote:
      'I buy all my zari borders, milk-silk laces, and thread boxes from Raja Lace near Karoli Chowk. Their yardage quality and matching shades are always reliable.',
    sortOrder: 1,
  },
  {
    id: 't-2',
    name: 'Hina Fatima',
    role: 'Home Buyer, Model Town Tobah',
    quote:
      'Ordering beauty creams, baby lotion, and household packs through WhatsApp saves me a trip to the bazaar. Same-day delivery arrives neatly packed at fair shop rates.',
    sortOrder: 2,
  },
  {
    id: 't-3',
    name: 'Muhammad Imran',
    role: 'Shopkeeper, Main Bazaar Tobah',
    quote:
      'Jalip Traders supplies genuine cosmetics and daily general store items at honest prices. Their wrapped hosiery gift boxes are our first choice for Eid and family weddings.',
    sortOrder: 3,
  },
  {
    id: 't-4',
    name: 'Nadia Tariq',
    role: 'Boutique Owner, Tobah',
    quote:
      'Having both Jalip Traders and Raja Lace online makes checking prices and ordering bridal trims or gift hampers effortless.',
    sortOrder: 4,
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-1',
    number: '01.',
    title: 'Beauty & Cosmetics Consultation',
    iconName: 'Sparkles',
    description:
      'Personalized skin-type recommendations for daily brightening creams, botanical serums, and bridal makeup essentials stocked at Jalip Traders.',
    highlights: ['Verified sealed retail batches', 'Bridal vanity kit assembly', 'Shade & skin-tone guidance'],
    sortOrder: 1,
  },
  {
    id: 'srv-2',
    number: '02.',
    title: 'Bridal Lace & Tailoring Supply',
    iconName: 'Scissors',
    description:
      'Dedicated counter at Raja Lace & General Store supplying antique zari borders, embroidered trims, satin ribbons, buttons, and mercerized threads.',
    highlights: ['Custom yardage cuts', 'Matching thread & lace pairing', 'Master tailor bulk rates'],
    sortOrder: 2,
  },
  {
    id: 'srv-3',
    number: '03.',
    title: 'Custom Gift Boxes & Hampers',
    iconName: 'Gift',
    description:
      'Thoughtful emerald-and-gold presentation boxes assembled to order for Eid, weddings, baby showers, and family celebrations.',
    highlights: ['Hosiery, bath & beauty combinations', 'Ribbon wrapping & gift notes', 'Event & bulk family orders'],
    sortOrder: 3,
  },
  {
    id: 'srv-4',
    number: '04.',
    title: 'Tobah Local & Nationwide COD',
    iconName: 'Truck',
    description:
      'Same-day rider dispatch across Tobah and reliable courier delivery across Pakistan with Cash on Delivery.',
    highlights: ['Free delivery in Tobah above Rs. 3,000', 'Same-day local dispatch before 5 PM', 'Counter pickup at Karoli Chowk'],
    sortOrder: 4,
  },
  {
    id: 'srv-5',
    number: '05.',
    title: 'Wholesale & Salon Restocking',
    iconName: 'PackageCheck',
    description:
      'Consistent wholesale pricing and priority stock allocation for neighborhood general stores, beauty parlors, and tailoring boutiques.',
    highlights: ['Competitive trade rates', 'Direct Jalip Traders sourcing', 'Weekly replenishment support'],
    sortOrder: 5,
  },
];

export function formatPKR(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}
