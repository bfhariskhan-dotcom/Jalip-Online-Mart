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
  shopSource: 'Jalip Traders' | 'Raja Lace & General Store';
  price: number;
  compareAtPrice?: number;
  unit: string;
  image: string;
  fallbackImage: string;
  gallery: {src: string; alt: string; fallback: string}[];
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
  sortOrder?: number;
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

export const PRODUCTS: Product[] = [
  // ======================== 1. BEAUTY & CREAMS (5) ========================
  {
    id: 'bc-01',
    slug: 'daily-glow-fairness-beauty-cream',
    name: 'Daily Glow Fairness & Beauty Cream',
    category: 'beauty-creams',
    categoryLabel: 'Beauty & Creams',
    shopSource: 'Jalip Traders',
    price: 350,
    compareAtPrice: 420,
    unit: '50g Pack',
    image: 'https://images.pexels.com/photos/34544440/pexels-photo-34544440/free-photo-of-luxurious-cream-jar-with-elegant-packaging.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.beautyCream,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/34544440/pexels-photo-34544440/free-photo-of-luxurious-cream-jar-with-elegant-packaging.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Daily Glow Beauty Cream jar',
        fallback: LOCAL_FALLBACKS.beautyCream,
      },
      {
        src: 'https://images.pexels.com/photos/13095140/pexels-photo-13095140.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Skincare shelves at Jalip Traders',
        fallback: LOCAL_FALLBACKS.beautyCream,
      },
    ],
    shortDescription: 'Everyday smooth-finish beauty cream for fresh, clear, even-toned skin.',
    description:
      'A popular everyday beauty cream stocked fresh at Jalip Traders. Absorbs quickly without stickiness, helps reduce dullness from heat and dust, and keeps facial skin soft all day.',
    highlights: [
      'Smooth daily moisturizing formula for Pakistani weather',
      'Sealed original company pack',
      'Suitable for morning and night application',
    ],
    specifications: [
      {label: 'Net Weight', value: '50g Sealed Jar'},
      {label: 'Counter', value: 'Jalip Traders, Main Bazaar'},
      {label: 'Skin Type', value: 'Normal to Combination'},
    ],
    variants: [
      {id: 'single', label: 'Single Jar (50g)', priceOffset: 0},
      {id: 'pack-2', label: 'Twin Saver Pack', priceOffset: 300},
    ],
    stockStatus: 'Best Seller',
    featured: true,
  },
  {
    id: 'bc-02',
    slug: 'soft-aloe-cold-cream-body-lotion',
    name: 'Soft Aloe Cold Cream & Body Lotion',
    category: 'beauty-creams',
    categoryLabel: 'Beauty & Creams',
    shopSource: 'Jalip Traders',
    price: 420,
    compareAtPrice: 490,
    unit: '200ml Bottle',
    image: 'https://images.pexels.com/photos/7319145/pexels-photo-7319145.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.beautyCream,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/7319145/pexels-photo-7319145.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Moisturizing aloe lotion bottle',
        fallback: LOCAL_FALLBACKS.beautyCream,
      },
    ],
    shortDescription: 'Rich moisturizing cold lotion for dry hands, face, and winter skin protection.',
    description:
      'Everyday family moisturizing lotion enriched with aloe vera and vitamin E. Prevents winter flaking and keeps hands and skin supple after washing.',
    highlights: [
      'Non-greasy deep moisture',
      'Mild clean floral scent',
      'Family-size 200ml pump/flip bottle',
    ],
    specifications: [
      {label: 'Volume', value: '200ml'},
      {label: 'Key Ingredient', value: 'Aloe Vera & Vitamin E'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: '200ml', label: '200ml Bottle', priceOffset: 0},
      {id: '400ml', label: '400ml Family Size', priceOffset: 320},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'bc-03',
    slug: 'vitamin-c-brightening-drop-serum',
    name: 'Vitamin C Skin Brightening Drop Serum',
    category: 'beauty-creams',
    categoryLabel: 'Beauty & Creams',
    shopSource: 'Jalip Traders',
    price: 580,
    compareAtPrice: 680,
    unit: '30ml Dropper',
    image: 'https://images.pexels.com/photos/35899861/pexels-photo-35899861/free-photo-of-brown-dropper-bottle-on-glass-surface.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.beautyCream,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/35899861/pexels-photo-35899861/free-photo-of-brown-dropper-bottle-on-glass-surface.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Vitamin C facial serum dropper bottle',
        fallback: LOCAL_FALLBACKS.beautyCream,
      },
    ],
    shortDescription: 'Lightweight brightening serum drops for dark spots and uneven facial tone.',
    description:
      'Fast-absorbing vitamin C facial serum formulated to layer cleanly under daily beauty creams or sunblock for brighter, smoother skin texture.',
    highlights: [
      'Easy glass dropper applicator',
      'Works cleanly under makeup or day cream',
      'Fresh batch stock',
    ],
    specifications: [
      {label: 'Size', value: '30ml Glass Bottle'},
      {label: 'Usage', value: '2–3 Drops Morning & Night'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: 'vit-c', label: 'Vitamin C Glow (30ml)', priceOffset: 0},
      {id: 'hyaluronic', label: 'Hyaluronic Hydrate (30ml)', priceOffset: 70},
    ],
    stockStatus: 'Fresh Stock',
    featured: true,
  },
  {
    id: 'bc-04',
    slug: 'neem-lemon-daily-whitening-face-wash',
    name: 'Herbal Neem & Lemon Daily Face Wash',
    category: 'beauty-creams',
    categoryLabel: 'Beauty & Creams',
    shopSource: 'Jalip Traders',
    price: 380,
    unit: '100ml Tube',
    image: 'https://images.pexels.com/photos/26423848/pexels-photo-26423848/free-photo-of-a-face-wash-on-a-rock.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.beautyCream,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/26423848/pexels-photo-26423848/free-photo-of-a-face-wash-on-a-rock.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Daily foaming facial wash tube',
        fallback: LOCAL_FALLBACKS.beautyCream,
      },
    ],
    shortDescription: 'Deep-cleansing oil control face wash that removes dust and keeps pores clear.',
    description:
      'Gentle foaming cleanser with herbal neem and citrus extracts that clears street dust and excess oil without leaving skin tight.',
    highlights: [
      'Removes daily oil & pollution cleanly',
      'Gentle herbal extract formula',
      'Travel-friendly 100ml squeeze tube',
    ],
    specifications: [
      {label: 'Volume', value: '100ml'},
      {label: 'Formula', value: 'Oil-Control Foaming Gel'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: '100ml', label: '100ml Standard Tube', priceOffset: 0},
      {id: '150ml', label: '150ml Value Tube', priceOffset: 140},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'bc-05',
    slug: 'rose-facial-bleach-skin-polish-pack',
    name: 'Rose Facial Bleach & Skin Polish Pack',
    category: 'beauty-creams',
    categoryLabel: 'Beauty & Creams',
    shopSource: 'Jalip Traders',
    price: 450,
    unit: 'Complete Salon Pack',
    image: 'https://images.pexels.com/photos/13095140/pexels-photo-13095140.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.beautyCream,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/13095140/pexels-photo-13095140.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Facial polish and skincare cream jars',
        fallback: LOCAL_FALLBACKS.beautyCream,
      },
    ],
    shortDescription: 'Home and parlor skin polish kit for instant pre-event facial brightness.',
    description:
      'Complete cream bleach and soothing booster set trusted by both home users and local beauty parlors in Tobah for clean, gentle facial polishing before Eid or weddings.',
    highlights: [
      'Includes cream base, activator & soothing lotion',
      'Low-irritation rose formula',
      'Enough for 4–5 full facial uses',
    ],
    specifications: [
      {label: 'Pack Type', value: 'Cream + Activator + Soother'},
      {label: 'Applications', value: '4–5 Home Uses'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: 'home-pack', label: 'Standard Home Pack', priceOffset: 0},
      {id: 'parlor-jar', label: 'Parlor Jumbo Jar', priceOffset: 650},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },

  // ======================== 2. COSMETICS (5) ========================
  {
    id: 'co-01',
    slug: 'matte-velvet-lipstick-collection',
    name: 'Matte Velvet Daily Lipstick Shades',
    category: 'cosmetics',
    categoryLabel: 'Cosmetics',
    shopSource: 'Jalip Traders',
    price: 350,
    compareAtPrice: 450,
    unit: 'Single Stick / Pack',
    image: 'https://images.pexels.com/photos/7810573/pexels-photo-7810573.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.cosmeticsKit,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/7810573/pexels-photo-7810573.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Matte lipstick shades',
        fallback: LOCAL_FALLBACKS.cosmeticsKit,
      },
    ],
    shortDescription: 'Smooth long-wear matte lipsticks in festive red, tea-pink, and everyday nude.',
    description:
      'Pigmented everyday matte lipsticks that glide smoothly without cracking. Available in bestselling Pakistani wedding reds, soft rose pink, and natural tea-rose shades.',
    highlights: [
      'Rich one-stroke color payoff',
      'Comfortable matte texture with vitamin E',
      'Multiple popular everyday shades',
    ],
    specifications: [
      {label: 'Finish', value: 'Soft Matte'},
      {label: 'Shades', value: 'Bridal Red, Tea Pink, Nude'},
      {label: 'Counter', value: 'Jalip Traders Cosmetics'},
    ],
    variants: [
      {id: 'bridal-red', label: 'Bridal Crimson (Single)', priceOffset: 0},
      {id: 'tea-pink', label: 'Everyday Tea Pink (Single)', priceOffset: 0},
      {id: 'pack-of-3', label: '3-Shade Value Combo', priceOffset: 600},
    ],
    stockStatus: 'Best Seller',
    featured: true,
  },
  {
    id: 'co-02',
    slug: 'silk-finish-compact-powder-kit',
    name: '2-in-1 Compact Face Powder & Brush Kit',
    category: 'cosmetics',
    categoryLabel: 'Cosmetics',
    shopSource: 'Jalip Traders',
    price: 480,
    unit: 'Compact + Mirror',
    image: 'https://images.pexels.com/photos/7256102/pexels-photo-7256102.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.cosmeticsKit,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/7256102/pexels-photo-7256102.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Compact powder and cosmetics flatlay',
        fallback: LOCAL_FALLBACKS.cosmeticsKit,
      },
    ],
    shortDescription: 'Oil-absorbing pressed powder compact with built-in mirror and sponge puff.',
    description:
      'Everyday lightweight pressed face powder that sets foundation cleanly and keeps shine away during warm afternoons.',
    highlights: [
      'Smooth natural matte coverage',
      'Built-in mirror and soft sponge',
      'Ivory, Natural, and Warm Beige tones',
    ],
    specifications: [
      {label: 'Weight', value: '12g Pressed Compact'},
      {label: 'Coverage', value: 'Medium Buildable'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: 'ivory-01', label: 'Shade 01 · Fair Ivory', priceOffset: 0},
      {id: 'natural-02', label: 'Shade 02 · Natural Beige', priceOffset: 0},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'co-03',
    slug: 'waterproof-kajal-winged-eyeliner-pen',
    name: 'Waterproof Black Kajal & Eyeliner Pen',
    category: 'cosmetics',
    categoryLabel: 'Cosmetics',
    shopSource: 'Jalip Traders',
    price: 260,
    unit: 'Single Pen',
    image: 'https://images.pexels.com/photos/2693644/pexels-photo-2693644.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.cosmeticsKit,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/2693644/pexels-photo-2693644.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Black waterproof eyeliner and eye makeup',
        fallback: LOCAL_FALLBACKS.cosmeticsKit,
      },
    ],
    shortDescription: 'Jet-black smudge-resistant liner marker for crisp winged eyes all day.',
    description:
      'Precision felt-tip black eyeliner designed for clean single-pass lines that resist humidity and stay sharp from morning to evening.',
    highlights: [
      'Intense carbon-black pigment',
      'Fast-dry smudge-resistant finish',
      'Easy grip precision tip',
    ],
    specifications: [
      {label: 'Color', value: 'Jet Black'},
      {label: 'Tip Style', value: 'Fine Felt Marker'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: 'eyeliner', label: 'Waterproof Liner Pen', priceOffset: 0},
      {id: 'liner-mascara', label: 'Liner + Volume Mascara Duo', priceOffset: 360},
    ],
    stockStatus: 'Best Seller',
    featured: true,
  },
  {
    id: 'co-04',
    slug: 'full-coverage-liquid-bb-foundation',
    name: 'Full-Coverage Liquid BB Foundation',
    category: 'cosmetics',
    categoryLabel: 'Cosmetics',
    shopSource: 'Jalip Traders',
    price: 550,
    compareAtPrice: 650,
    unit: '30ml Pump Bottle',
    image: 'https://images.pexels.com/photos/8981522/pexels-photo-8981522.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.cosmeticsKit,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/8981522/pexels-photo-8981522.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Liquid foundation bottle',
        fallback: LOCAL_FALLBACKS.cosmeticsKit,
      },
    ],
    shortDescription: 'Breathable liquid base foundation that blends evenly for weddings and daily wear.',
    description:
      'Smooth liquid base foundation offering even coverage without caking. Ideal for everyday college/office wear or layered party makeup.',
    highlights: [
      'Hygienic pump bottle dispenser',
      'Natural satin-matte finish',
      'Matches fair to medium-warm skin tones',
    ],
    specifications: [
      {label: 'Volume', value: '30ml'},
      {label: 'Finish', value: 'Natural Satin Matte'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: 'porcelain', label: 'Light Porcelain', priceOffset: 0},
      {id: 'warm-sand', label: 'Warm Sand', priceOffset: 0},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'co-05',
    slug: 'bridal-eyeshadow-palette-brush-set',
    name: '12-Shade Eyeshadow Palette & Soft Brushes',
    category: 'cosmetics',
    categoryLabel: 'Cosmetics',
    shopSource: 'Jalip Traders',
    price: 780,
    unit: 'Palette + Brushes',
    image: 'https://images.pexels.com/photos/4889720/pexels-photo-4889720.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.cosmeticsKit,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/4889720/pexels-photo-4889720.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Eyeshadow palette and brushes',
        fallback: LOCAL_FALLBACKS.cosmeticsKit,
      },
    ],
    shortDescription: 'Matte and shimmer golden, bronze, and rose eyeshadow shades with blending brushes.',
    description:
      'Versatile 12-color eye palette combining everyday soft browns with festive gold and copper shimmers for bridal and Walima looks.',
    highlights: [
      'Includes both matte crease and shimmer lid shades',
      'Low fallout silky texture',
      'Paired with soft synthetic brushes',
    ],
    specifications: [
      {label: 'Shades', value: '12 Warm & Festive Colors'},
      {label: 'Counter', value: 'Jalip Traders Cosmetics'},
    ],
    variants: [
      {id: 'palette-only', label: '12-Shade Palette', priceOffset: 0},
      {id: 'with-brushes', label: 'Palette + 5-Piece Brush Set', priceOffset: 350},
    ],
    stockStatus: 'Fresh Stock',
    featured: false,
  },

  // ======================== 3. BABY CARE (5) ========================
  {
    id: 'bb-01',
    slug: 'mild-baby-moisturizing-lotion-shampoo',
    name: 'Gentle Baby Lotion & Tear-Free Shampoo',
    category: 'baby-care',
    categoryLabel: 'Baby Care',
    shopSource: 'Raja Lace & General Store',
    price: 580,
    compareAtPrice: 680,
    unit: '200ml Bottle',
    image: 'https://images.pexels.com/photos/20509001/pexels-photo-20509001.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.babyCare,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/20509001/pexels-photo-20509001.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Gentle baby care lotion bottle',
        fallback: LOCAL_FALLBACKS.babyCare,
      },
    ],
    shortDescription: 'Mild, soap-free daily baby lotion and bath cleanser safe for newborn skin.',
    description:
      'Formulated gently for babies and toddlers. Helps lock in soft skin moisture after bath time without harsh chemicals or heavy perfumes.',
    highlights: [
      'Hypoallergenic mild baby formula',
      'No harsh dyes or drying alcohols',
      'Trusted fresh batch at Raja Lace & General Store',
    ],
    specifications: [
      {label: 'Volume', value: '200ml'},
      {label: 'Age Group', value: 'Newborn & Toddlers'},
      {label: 'Counter', value: 'Raja Lace & General Store'},
    ],
    variants: [
      {id: 'lotion', label: 'Baby Lotion (200ml)', priceOffset: 0},
      {id: 'shampoo', label: 'Tear-Free Shampoo (200ml)', priceOffset: 0},
      {id: 'combo', label: 'Lotion + Shampoo Combo', priceOffset: 520},
    ],
    stockStatus: 'Best Seller',
    featured: true,
  },
  {
    id: 'bb-02',
    slug: 'bpa-free-anti-colic-baby-feeding-bottle',
    name: 'BPA-Free Baby Feeding Bottle (250ml)',
    category: 'baby-care',
    categoryLabel: 'Baby Care',
    shopSource: 'Raja Lace & General Store',
    price: 450,
    unit: '250ml Bottle + Cap',
    image: 'https://images.pexels.com/photos/7282619/pexels-photo-7282619.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.babyCare,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/7282619/pexels-photo-7282619.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'BPA-free baby milk feeding bottle',
        fallback: LOCAL_FALLBACKS.babyCare,
      },
    ],
    shortDescription: 'Clear measurement-marked baby milk feeder with soft silicone anti-colic teat.',
    description:
      'Durable, easy-to-sterilize baby feeding bottle featuring soft food-grade silicone nipple and tight spill-proof travel cap.',
    highlights: [
      '100% BPA-free baby-safe plastic',
      'Soft silicone nipple for smooth latch',
      'Easy-read ml & oz markings',
    ],
    specifications: [
      {label: 'Capacity', value: '250ml Standard'},
      {label: 'Nipple Material', value: 'Soft Silicone'},
      {label: 'Counter', value: 'Raja Lace & General Store'},
    ],
    variants: [
      {id: '150ml', label: 'Small (150ml)', priceOffset: -60},
      {id: '250ml', label: 'Standard (250ml)', priceOffset: 0},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'bb-03',
    slug: 'soft-cotton-newborn-romper-socks-set',
    name: 'Soft Cotton Newborn Suit & Socks Pair',
    category: 'baby-care',
    categoryLabel: 'Baby Care',
    shopSource: 'Raja Lace & General Store',
    price: 650,
    unit: 'Baby Clothing Set',
    image: 'https://images.pexels.com/photos/29015875/pexels-photo-29015875.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.babyCare,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/29015875/pexels-photo-29015875.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Folded soft cotton baby clothes',
        fallback: LOCAL_FALLBACKS.babyCare,
      },
    ],
    shortDescription: 'Breathable pure cotton baby vest, romper, and soft ankle socks for daily wear.',
    description:
      'Gentle stitched cotton newborn garments that stay soft after washing. Ideal for everyday home wear or welcoming newborn baby gift baskets.',
    highlights: [
      '100% breathable soft cotton fabric',
      'No scratchy inner tags or seams',
      'Washable everyday colors',
    ],
    specifications: [
      {label: 'Fabric', value: 'Pure Combed Cotton'},
      {label: 'Sizes', value: '0–3M, 3–6M, 6–12M'},
      {label: 'Counter', value: 'Raja Lace & General Store'},
    ],
    variants: [
      {id: '0-3m', label: 'Newborn (0–3 Months)', priceOffset: 0},
      {id: '3-6m', label: 'Infant (3–6 Months)', priceOffset: 0},
      {id: '6-12m', label: 'Baby (6–12 Months)', priceOffset: 80},
    ],
    stockStatus: 'In Stock',
    featured: true,
  },
  {
    id: 'bb-04',
    slug: 'talc-free-cooling-baby-powder-200g',
    name: 'Pure Cooling Baby Powder & Rash Care',
    category: 'baby-care',
    categoryLabel: 'Baby Care',
    shopSource: 'Raja Lace & General Store',
    price: 290,
    unit: '200g Shaker Bottle',
    image: LOCAL_FALLBACKS.babyCare,
    fallbackImage: LOCAL_FALLBACKS.babyCare,
    gallery: [
      {
        src: LOCAL_FALLBACKS.babyCare,
        alt: 'Mild cooling baby powder container',
        fallback: LOCAL_FALLBACKS.babyCare,
      },
    ],
    shortDescription: 'Soothing cornstarch-based baby powder that keeps skin dry and rash-free.',
    description:
      'Fine cooling baby powder formulated to absorb diaper moisture and prevent heat prickly rash during hot summer months in Punjab.',
    highlights: [
      'Keeps baby folds dry and comfortable',
      'Mild aloe & chamomile freshness',
      'Twist-lock spill-safe cap',
    ],
    specifications: [
      {label: 'Weight', value: '200g'},
      {label: 'Counter', value: 'Raja Lace & General Store'},
    ],
    variants: [
      {id: '100g', label: '100g Pack', priceOffset: -90},
      {id: '200g', label: '200g Family Bottle', priceOffset: 0},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'bb-05',
    slug: 'gentle-baby-wet-wipes-80-sheets',
    name: 'Aloe Baby Wet Wipes (80-Sheet Flip Pack)',
    category: 'baby-care',
    categoryLabel: 'Baby Care',
    shopSource: 'Raja Lace & General Store',
    price: 240,
    unit: '80 Thick Wipes',
    image: 'https://images.pexels.com/photos/6690839/pexels-photo-6690839.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.babyCare,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/6690839/pexels-photo-6690839.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Gentle baby care and soap essentials',
        fallback: LOCAL_FALLBACKS.babyCare,
      },
    ],
    shortDescription: 'Alcohol-free thick embossed baby wipes with snap-lock moisture lid.',
    description:
      'Extra-soft purified water wipes for quick diaper changes and messy hands. Sealed flip-top cap keeps the last sheet just as moist as the first.',
    highlights: [
      'Alcohol-free & paraben-free',
      'Snap-lid locks in moisture',
      'Soft textured cotton-feel sheets',
    ],
    specifications: [
      {label: 'Sheet Count', value: '80 Wipes per Pack'},
      {label: 'Counter', value: 'Raja Lace & General Store'},
    ],
    variants: [
      {id: 'single-pack', label: 'Single Pack (80 Wipes)', priceOffset: 0},
      {id: '3-pack', label: '3-Pack Value Bundle', priceOffset: 430},
    ],
    stockStatus: 'Fresh Stock',
    featured: false,
  },

  // ======================== 4. HOSIERY & GIFTS (5) ========================
  {
    id: 'hg-01',
    slug: 'mens-combed-cotton-socks-3-pair-pack',
    name: "Men's Combed Cotton Socks (3-Pair Pack)",
    category: 'hosiery-gifts',
    categoryLabel: 'Hosiery & Gifts',
    shopSource: 'Raja Lace & General Store',
    price: 450,
    compareAtPrice: 540,
    unit: '3 Pairs Pack',
    image: 'https://images.pexels.com/photos/10563910/pexels-photo-10563910.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.hosieryGift,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/10563910/pexels-photo-10563910.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Folded combed cotton socks pack',
        fallback: LOCAL_FALLBACKS.hosieryGift,
      },
    ],
    shortDescription: 'Breathable soft cotton dress and casual socks in Black, Charcoal, and Navy.',
    description:
      'Durable everyday cotton socks with comfortable elastic cuffs that stay in place without squeezing. Ideal for office, school, and casual wear.',
    highlights: [
      'Breathable sweat-absorbent cotton knit',
      'Reinforced heel and toe stitching',
      'Free size fits 40–44 EU',
    ],
    specifications: [
      {label: 'Pack', value: '3 Pairs'},
      {label: 'Colors', value: 'Black, Charcoal, Navy'},
      {label: 'Counter', value: 'Raja Lace Hosiery'},
    ],
    variants: [
      {id: 'crew-3', label: 'Full Crew (3 Pairs)', priceOffset: 0},
      {id: 'ankle-3', label: 'Ankle Fit (3 Pairs)', priceOffset: -50},
    ],
    stockStatus: 'Best Seller',
    featured: true,
  },
  {
    id: 'hg-02',
    slug: 'eid-wedding-wrapped-gift-box-set',
    name: 'Eid & Wedding Wrapped Gift Box Set',
    category: 'hosiery-gifts',
    categoryLabel: 'Hosiery & Gifts',
    shopSource: 'Raja Lace & General Store',
    price: 1450,
    compareAtPrice: 1750,
    unit: 'Ribbon Gift Box',
    image: 'https://images.pexels.com/photos/6087540/pexels-photo-6087540.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.hosieryGift,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/6087540/pexels-photo-6087540.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Ribbon-tied gift box hamper',
        fallback: LOCAL_FALLBACKS.hosieryGift,
      },
    ],
    shortDescription: 'Ready-to-gift ribbon presentation box curated with fragrance, soaps, and hosiery.',
    description:
      'Neatly packed in Main Bazaar Tobah for weddings, anniversaries, Eid gifts, and family visits. Saves wrapping hassle with crisp satin ribbon presentation.',
    highlights: [
      'Includes gift-wrapped box & satin bow',
      'Customizable contents via WhatsApp',
      'Same-day gift delivery in Tobah City',
    ],
    specifications: [
      {label: 'Box Style', value: 'Rigid Ribbon Presentation Box'},
      {label: 'Counter', value: 'Raja Lace & General Store'},
    ],
    variants: [
      {id: 'gents-gift', label: 'Gents Gift Edition', priceOffset: 0},
      {id: 'ladies-gift', label: 'Ladies Beauty & Perfume Box', priceOffset: 200},
    ],
    stockStatus: 'In Stock',
    featured: true,
  },
  {
    id: 'hg-03',
    slug: 'luxury-pocket-perfume-gift-bottle',
    name: 'Long-Lasting Eau De Parfum Gift Bottle',
    category: 'hosiery-gifts',
    categoryLabel: 'Hosiery & Gifts',
    shopSource: 'Jalip Traders',
    price: 950,
    compareAtPrice: 1150,
    unit: '50ml Glass Spray',
    image: 'https://images.pexels.com/photos/10873814/pexels-photo-10873814.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.hosieryGift,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/10873814/pexels-photo-10873814.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Glass perfume gift spray bottle',
        fallback: LOCAL_FALLBACKS.hosieryGift,
      },
    ],
    shortDescription: 'Warm woody-floral everyday fragrance packaged in a heavy glass spray bottle.',
    description:
      'A popular gifting fragrance stocked at Jalip Traders. Balanced fresh top notes and warm musk dry-down that lasts cleanly through workdays and gatherings.',
    highlights: [
      'Fine mist atomizer spray',
      'Boxed for instant gifting',
      'Available in Mens Oud & Ladies Floral',
    ],
    specifications: [
      {label: 'Volume', value: '50ml EDP'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: 'mens-oud', label: "Men's Woody Oud (50ml)", priceOffset: 0},
      {id: 'ladies-floral', label: "Ladies Rose Amber (50ml)", priceOffset: 0},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'hg-04',
    slug: 'cotton-undergarment-banyan-3-pack',
    name: 'Pure Cotton Vest & Undergarment Pack',
    category: 'hosiery-gifts',
    categoryLabel: 'Hosiery & Gifts',
    shopSource: 'Raja Lace & General Store',
    price: 780,
    unit: '3-Piece Hosiery Pack',
    image: LOCAL_FALLBACKS.hosieryGift,
    fallbackImage: LOCAL_FALLBACKS.hosieryGift,
    gallery: [
      {
        src: LOCAL_FALLBACKS.hosieryGift,
        alt: 'Combed cotton hosiery pack',
        fallback: LOCAL_FALLBACKS.hosieryGift,
      },
    ],
    shortDescription: 'Soft 100% combed cotton sleeveless vests and undergarments in sizes M to XXL.',
    description:
      'Everyday breathable hosiery stitched for comfort in warm Pakistani summers. Retains shape after repeated machine or hand washes.',
    highlights: [
      'Sweat-absorbent fine ribbed cotton',
      'Tagless neck comfort',
      'Full size range available',
    ],
    specifications: [
      {label: 'Material', value: '100% Combed Cotton'},
      {label: 'Sizes', value: 'M, L, XL, XXL'},
      {label: 'Counter', value: 'Raja Lace Hosiery'},
    ],
    variants: [
      {id: 'size-m-l', label: 'Medium / Large (3-Pack)', priceOffset: 0},
      {id: 'size-xl-xxl', label: 'XL / XXL (3-Pack)', priceOffset: 90},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'hg-05',
    slug: 'winter-wool-socks-gloves-hosiery-set',
    name: 'Winter Warm Wool Socks & Gloves Set',
    category: 'hosiery-gifts',
    categoryLabel: 'Hosiery & Gifts',
    shopSource: 'Raja Lace & General Store',
    price: 550,
    unit: 'Socks + Gloves Pair',
    image: 'https://images.pexels.com/photos/10563910/pexels-photo-10563910.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.hosieryGift,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/10563910/pexels-photo-10563910.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Warm winter wool hosiery socks',
        fallback: LOCAL_FALLBACKS.hosieryGift,
      },
    ],
    shortDescription: 'Thick terry-lined thermal socks and knit gloves for chilly winter mornings.',
    description:
      'Cozy fleece-lined socks and stretch-knit gloves for men, women, and kids during cold December–January mornings.',
    highlights: [
      'Soft brushed thermal interior',
      'Stretchable comfortable wrist & ankle fit',
      'Great for motorbike commuters & students',
    ],
    specifications: [
      {label: 'Material', value: 'Thermal Wool Blend'},
      {label: 'Counter', value: 'Raja Lace Hosiery'},
    ],
    variants: [
      {id: 'adults', label: 'Adult Set (Socks + Gloves)', priceOffset: 0},
      {id: 'kids', label: 'Kids Winter Set', priceOffset: -100},
    ],
    stockStatus: 'Fresh Stock',
    featured: false,
  },

  // ======================== 5. TAILORING & LACE (5) ========================
  {
    id: 'tl-01',
    slug: 'bridal-zari-gota-lace-roll',
    name: 'Bridal Zari & Gota Lace Border (9 Yards)',
    category: 'tailoring-lace',
    categoryLabel: 'Tailoring & Lace',
    shopSource: 'Raja Lace & General Store',
    price: 650,
    compareAtPrice: 780,
    unit: '9-Yard Full Roll',
    image: 'https://images.pexels.com/photos/6276032/pexels-photo-6276032.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.heroLace,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/6276032/pexels-photo-6276032.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Intricate bridal zari lace border',
        fallback: LOCAL_FALLBACKS.heroLace,
      },
    ],
    shortDescription: 'Antique gold and silver zari borders for dupattas, lehengas, and festive suits.',
    description:
      'Signature Raja Lace & General Store specialty from Karoli Chowk, Main Bazaar. Woven metallic zari border ideal for bridal dupattas, shirt damans, and festive Eid outfits.',
    highlights: [
      'Smooth fabric edge for easy sewing',
      'Full 9-yard roll (or custom yardage)',
      'Tarnish-resistant gold & silver finish',
    ],
    specifications: [
      {label: 'Length', value: '9 Yards Standard Roll'},
      {label: 'Width', value: '1.25 Inch / 2 Inch'},
      {label: 'Counter', value: 'Raja Lace, Karoli Chowk'},
    ],
    variants: [
      {id: 'gold-1in', label: 'Antique Gold (9 Yards)', priceOffset: 0},
      {id: 'silver-1in', label: 'Silver Zari (9 Yards)', priceOffset: 0},
      {id: 'wide-bridal', label: 'Wide Bridal Border (9 Yards)', priceOffset: 350},
    ],
    stockStatus: 'Best Seller',
    featured: true,
  },
  {
    id: 'tl-02',
    slug: 'cotton-shuttle-milk-silk-daman-lace',
    name: 'Cotton Shuttle & Milk Silk Daman Lace',
    category: 'tailoring-lace',
    categoryLabel: 'Tailoring & Lace',
    shopSource: 'Raja Lace & General Store',
    price: 480,
    unit: '9-Yard Roll',
    image: 'https://images.pexels.com/photos/7498815/pexels-photo-7498815.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.heroLace,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/7498815/pexels-photo-7498815.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Delicate cotton shuttle and milk silk lace',
        fallback: LOCAL_FALLBACKS.heroLace,
      },
    ],
    shortDescription: 'Dyeable white, ivory, and black cotton shuttle laces for lawn and linen suits.',
    description:
      'Everyday lawn and summer suit finishing laces. Soft milk-silk and cotton shuttle patterns that dye cleanly to match any kameez or trouser fabric.',
    highlights: [
      '100% dyeable ivory & white cotton options',
      'Crisp scalloped pattern for sleeves & trousers',
      'Wholesale multi-roll pricing available',
    ],
    specifications: [
      {label: 'Length', value: '9 Yards'},
      {label: 'Colors', value: 'White (Dyeable), Black, Off-White'},
      {label: 'Counter', value: 'Raja Lace, Karoli Chowk'},
    ],
    variants: [
      {id: 'white-dyeable', label: 'White Dyeable (9 Yards)', priceOffset: 0},
      {id: 'jet-black', label: 'Black Scallop (9 Yards)', priceOffset: 0},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'tl-03',
    slug: 'colorful-mercerized-stitching-threads-12-pack',
    name: 'Stitching Thread Spools (12-Color Box)',
    category: 'tailoring-lace',
    categoryLabel: 'Tailoring & Lace',
    shopSource: 'Raja Lace & General Store',
    price: 360,
    unit: '12 Spools Box',
    image: 'https://images.pexels.com/photos/7116999/pexels-photo-7116999.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.heroLace,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/7116999/pexels-photo-7116999.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Colorful sewing thread spools',
        fallback: LOCAL_FALLBACKS.heroLace,
      },
    ],
    shortDescription: 'High-strength colorfast machine & hand sewing thread spools in essential shades.',
    description:
      'Strong mercerized stitching thread that runs smoothly through domestic and commercial sewing machines without snapping or fraying.',
    highlights: [
      'Colorfast dye won’t bleed onto white lawn',
      'High-tensile smooth finish',
      'Essential matching shades in one box',
    ],
    specifications: [
      {label: 'Quantity', value: '12 Spools per Box'},
      {label: 'Counter', value: 'Raja Lace Tailoring'},
    ],
    variants: [
      {id: 'multi-12', label: '12 Assorted Colors', priceOffset: 0},
      {id: 'black-white-12', label: '6 Black + 6 White Box', priceOffset: 0},
    ],
    stockStatus: 'In Stock',
    featured: true,
  },
  {
    id: 'tl-04',
    slug: 'tailor-steel-scissors-measuring-tape',
    name: 'Heavy Steel Tailor Scissors & Tape Kit',
    category: 'tailoring-lace',
    categoryLabel: 'Tailoring & Lace',
    shopSource: 'Raja Lace & General Store',
    price: 540,
    unit: 'Scissors + 60" Tape',
    image: 'https://images.pexels.com/photos/35009367/pexels-photo-35009367.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.heroLace,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/35009367/pexels-photo-35009367.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Sharp tailoring scissors and fabric tools',
        fallback: LOCAL_FALLBACKS.heroLace,
      },
    ],
    shortDescription: 'Razor-sharp 9-inch fabric cutting shears paired with flexible tailor measuring tape.',
    description:
      'Balanced carbon-steel cloth cutting scissors built for daily home stitching and boutique cutting tables, bundled with a clear inch/cm measuring tape.',
    highlights: [
      'Clean crisp fabric cut from silk to denim',
      'Comfortable ergonomic grip handle',
      'Includes 60-inch dual-sided measuring tape',
    ],
    specifications: [
      {label: 'Blade Size', value: '9 Inch Steel Shear'},
      {label: 'Counter', value: 'Raja Lace Tailoring'},
    ],
    variants: [
      {id: '9-inch', label: '9" Scissors + Tape', priceOffset: 0},
      {id: '10-inch-pro', label: '10" Master Tailor Shears', priceOffset: 240},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'tl-05',
    slug: 'pearl-fancy-buttons-satin-ribbon-pack',
    name: 'Pearl Fancy Buttons & Satin Ribbon Set',
    category: 'tailoring-lace',
    categoryLabel: 'Tailoring & Lace',
    shopSource: 'Raja Lace & General Store',
    price: 220,
    unit: 'Buttons Card + Ribbon',
    image: 'https://images.pexels.com/photos/7723564/pexels-photo-7723564.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.heroLace,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/7723564/pexels-photo-7723564.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Buttons, ribbons, and tailoring notions',
        fallback: LOCAL_FALLBACKS.heroLace,
      },
    ],
    shortDescription: 'Assorted pearl kurta buttons, hooks, and satin piping ribbons for suit finishing.',
    description:
      'Complete suit finishing card featuring shank pearl buttons for necklines and sleeves along with satin piping dori and shirt hooks.',
    highlights: [
      'Wash-safe gold-rim & pearl kurta buttons',
      'Includes matching satin piping roll',
      'Essential tailoring counter staple',
    ],
    specifications: [
      {label: 'Contents', value: '24 Buttons + Satin Piping'},
      {label: 'Counter', value: 'Raja Lace, Karoli Chowk'},
    ],
    variants: [
      {id: 'pearl-gold', label: 'Pearl & Gold Set', priceOffset: 0},
      {id: 'crystal-silver', label: 'Crystal & Silver Set', priceOffset: 40},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },

  // ======================== 6. GENERAL STORE (5) ========================
  {
    id: 'gs-01',
    slug: 'family-moisturizing-bath-soap-4-pack',
    name: 'Family Moisturizing Bath Soap (4-Bar Pack)',
    category: 'general-store',
    categoryLabel: 'General Store',
    shopSource: 'Jalip Traders',
    price: 490,
    compareAtPrice: 560,
    unit: '4 x 115g Bars',
    image: 'https://images.pexels.com/photos/6690839/pexels-photo-6690839.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.hosieryGift,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/6690839/pexels-photo-6690839.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Moisturizing family bath soaps',
        fallback: LOCAL_FALLBACKS.hosieryGift,
      },
    ],
    shortDescription: 'Creamy daily bath bars with fresh floral fragrance in a 4-bar family saver pack.',
    description:
      'Everyday household bath soap bundle stocked at Jalip Traders General Store. Rich lather rinses cleanly and leaves skin soft and refreshed.',
    highlights: [
      '4 full-size 115g bars per bundle',
      'Creamy lather suitable for all family members',
      'Fresh weekly store stock',
    ],
    specifications: [
      {label: 'Pack Weight', value: '4 x 115g Bars'},
      {label: 'Counter', value: 'Jalip Traders General Wing'},
    ],
    variants: [
      {id: '4-pack', label: '4-Bar Family Pack', priceOffset: 0},
      {id: '8-pack', label: '8-Bar Monthly Pack', priceOffset: 450},
    ],
    stockStatus: 'Best Seller',
    featured: true,
  },
  {
    id: 'gs-02',
    slug: 'anti-dandruff-silky-shine-shampoo-400ml',
    name: 'Silky Shine & Anti-Dandruff Shampoo',
    category: 'general-store',
    categoryLabel: 'General Store',
    shopSource: 'Jalip Traders',
    price: 520,
    unit: '400ml Pump Bottle',
    image: 'https://images.pexels.com/photos/7451951/pexels-photo-7451951.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.heroBoutique,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/7451951/pexels-photo-7451951.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Shampoo bottles on general store shelf',
        fallback: LOCAL_FALLBACKS.heroBoutique,
      },
    ],
    shortDescription: 'Daily scalp-cleansing shampoo that reduces dandruff and adds natural shine.',
    description:
      'Reliable daily hair care bottle for men and women. Cleanses scalp buildup, softens frizz, and keeps hair manageable.',
    highlights: [
      'Large 400ml family bottle',
      'Controls dryness and flakes',
      'Smooth conditioning finish',
    ],
    specifications: [
      {label: 'Volume', value: '400ml'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: 'anti-dandruff', label: 'Anti-Dandruff (400ml)', priceOffset: 0},
      {id: 'black-shine', label: 'Black Shine Herbal (400ml)', priceOffset: 0},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'gs-03',
    slug: 'herbal-amla-almond-hair-oil',
    name: 'Herbal Amla & Almond Hair Nourishing Oil',
    category: 'general-store',
    categoryLabel: 'General Store',
    shopSource: 'Jalip Traders',
    price: 380,
    unit: '200ml Bottle',
    image: 'https://images.pexels.com/photos/28994394/pexels-photo-28994394.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.beautyCream,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/28994394/pexels-photo-28994394.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Herbal hair nourishing oil bottle',
        fallback: LOCAL_FALLBACKS.beautyCream,
      },
    ],
    shortDescription: 'Traditional non-sticky almond and amla oil for stronger roots and thick hair.',
    description:
      'Nourishing scalp oil enriched with almond and amla extracts to reduce hair fall from dryness and strengthen hair length naturally.',
    highlights: [
      'Light non-sticky absorption',
      'Traditional herbal root nourishment',
      'Pleasant mild botanical scent',
    ],
    specifications: [
      {label: 'Volume', value: '200ml'},
      {label: 'Counter', value: 'Jalip Traders General Store'},
    ],
    variants: [
      {id: '200ml', label: '200ml Standard', priceOffset: 0},
      {id: '400ml', label: '400ml Value Bottle', priceOffset: 300},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
  {
    id: 'gs-04',
    slug: 'long-lasting-deodorant-body-spray',
    name: 'Fresh Guard Body Spray & Deodorant (200ml)',
    category: 'general-store',
    categoryLabel: 'General Store',
    shopSource: 'Jalip Traders',
    price: 620,
    unit: '200ml Aerosol Can',
    image: 'https://images.pexels.com/photos/20594351/pexels-photo-20594351.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.heroBoutique,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/20594351/pexels-photo-20594351.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Fresh deodorant body spray can',
        fallback: LOCAL_FALLBACKS.heroBoutique,
      },
    ],
    shortDescription: '24-hour crisp odor protection body spray in Sport Cool and Floral Mist.',
    description:
      'Everyday body spray keeping you fresh during busy market days, college commutes, and summer heat without leaving white marks on dark clothes.',
    highlights: [
      '24-hour clean freshness',
      'No white residue on black shalwar kameez',
      'Men & Women scent options',
    ],
    specifications: [
      {label: 'Size', value: '200ml Spray'},
      {label: 'Counter', value: 'Jalip Traders'},
    ],
    variants: [
      {id: 'sport-cool', label: 'Sport Cool (Men)', priceOffset: 0},
      {id: 'floral-mist', label: 'Floral Mist (Women)', priceOffset: 0},
    ],
    stockStatus: 'Fresh Stock',
    featured: false,
  },
  {
    id: 'gs-05',
    slug: 'oral-care-toothpaste-brush-family-kit',
    name: 'Fresh Mint Toothpaste & 4-Brush Family Kit',
    category: 'general-store',
    categoryLabel: 'General Store',
    shopSource: 'Raja Lace & General Store',
    price: 420,
    unit: 'Toothpaste + 4 Brushes',
    image: 'https://images.pexels.com/photos/216729/pexels-photo-216729.jpeg?auto=compress&cs=tinysrgb&w=800',
    fallbackImage: LOCAL_FALLBACKS.heroBoutique,
    gallery: [
      {
        src: 'https://images.pexels.com/photos/216729/pexels-photo-216729.jpeg?auto=compress&cs=tinysrgb&w=900',
        alt: 'Toothbrushes and oral care kit',
        fallback: LOCAL_FALLBACKS.heroBoutique,
      },
    ],
    shortDescription: 'Complete family oral care pack with mint cavity-shield paste and 4 soft brushes.',
    description:
      'Value monthly household oral hygiene bundle with fluoride mint toothpaste and four medium-soft rounded-bristle brushes for the whole family.',
    highlights: [
      'Includes 4 color-coded toothbrushes',
      'Fresh peppermint breath protection',
      'Monthly family saver pricing',
    ],
    specifications: [
      {label: 'Contents', value: '150g Paste + 4 Brushes'},
      {label: 'Counter', value: 'Raja Lace & General Store'},
    ],
    variants: [
      {id: 'family-kit', label: 'Paste + 4 Brushes', priceOffset: 0},
      {id: 'double-paste', label: '2 Pastes + 4 Brushes', priceOffset: 190},
    ],
    stockStatus: 'In Stock',
    featured: false,
  },
];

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
