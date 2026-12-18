import {onAuthStateChanged, signInWithEmailAndPassword, signOut, User} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import React, {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import {
  CATEGORIES,
  CategoryMeta,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  HERO_SLIDES,
  HeroSlide,
  InquiryRecord,
  InquiryStatus,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  Product,
  PRODUCTS,
  ServiceItem,
  StoreSettings,
  Testimonial,
  TESTIMONIALS,
} from '../data/products';
import {
  ADMIN_UID,
  auth,
  db,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from '../lib/firebase';

export interface NewOrderPayload {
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
}

export interface NewInquiryPayload {
  source: 'Home' | 'Contact' | 'Services';
  name: string;
  phone: string;
  subject?: string;
  message: string;
}

interface StoreContextValue {
  products: Product[];
  categories: CategoryMeta[];
  heroSlides: HeroSlide[];
  testimonials: Testimonial[];
  services: ServiceItem[];
  settings: StoreSettings;
  loadingStore: boolean;

  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;

  refreshStoreData: () => Promise<void>;
  submitOrder: (payload: NewOrderPayload) => Promise<string>;
  submitInquiry: (payload: NewInquiryPayload) => Promise<string>;

  // Admin Operations
  saveProduct: (product: Product) => Promise<void>;
  duplicateProduct: (product: Product) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  deleteAllProducts: () => Promise<number>;
  saveCategory: (category: CategoryMeta & {sortOrder?: number}) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveHeroSlide: (slide: HeroSlide) => Promise<void>;
  deleteHeroSlide: (id: string) => Promise<void>;
  saveTestimonial: (item: Testimonial) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  saveService: (item: ServiceItem) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  saveSettings: (next: StoreSettings) => Promise<void>;

  fetchAdminOrders: () => Promise<OrderRecord[]>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;

  fetchAdminInquiries: () => Promise<InquiryRecord[]>;
  updateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;

  uploadImageToImgBB: (file: File) => Promise<string>;
}

const LEGACY_DUMMY_PRODUCT_IDS = new Set<string>([
  'bc-01', 'bc-02', 'bc-03', 'bc-04', 'bc-05',
  'cs-01', 'cs-02', 'cs-03', 'cs-04', 'cs-05',
  'co-01', 'co-02', 'co-03', 'co-04', 'co-05',
  'bb-01', 'bb-02', 'bb-03', 'bb-04', 'bb-05',
  'hg-01', 'hg-02', 'hg-03', 'hg-04', 'hg-05',
  'tl-01', 'tl-02', 'tl-03', 'tl-04', 'tl-05',
  'gs-01', 'gs-02', 'gs-03', 'gs-04', 'gs-05',
  'prod_1797520536370_ewnuwg',
]);

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function normalizeCitySpelling(text?: string): string {
  if (!text) return '';
  return text.replace(/Toba\s+Tek\s+Singh/gi, 'Tobah').replace(/\bToba\b/g, 'Tobah');
}

const LEGACY_SLIDE_IMAGES: Record<string, string> = {
  'https://images.pexels.com/photos/5498225/pexels-photo-5498225.jpeg?auto=compress&cs=tinysrgb&w=1600':
    HERO_SLIDES[0].image,
  'https://images.pexels.com/photos/13068364/pexels-photo-13068364.jpeg?auto=compress&cs=tinysrgb&w=1600':
    HERO_SLIDES[1].image,
  'https://images.pexels.com/photos/7116999/pexels-photo-7116999.jpeg?auto=compress&cs=tinysrgb&w=1600':
    HERO_SLIDES[2].image,
};

const LEGACY_CATEGORY_IMAGES: Record<string, string> = {
  'https://images.pexels.com/photos/7810573/pexels-photo-7810573.jpeg?auto=compress&cs=tinysrgb&w=900':
    CATEGORIES.find((c) => c.id === 'cosmetics')?.image || '',
  'https://images.pexels.com/photos/20509001/pexels-photo-20509001.jpeg?auto=compress&cs=tinysrgb&w=900':
    CATEGORIES.find((c) => c.id === 'baby-care')?.image || '',
  'https://images.pexels.com/photos/7116999/pexels-photo-7116999.jpeg?auto=compress&cs=tinysrgb&w=900':
    CATEGORIES.find((c) => c.id === 'tailoring-lace')?.image || '',
  'https://images.pexels.com/photos/7451951/pexels-photo-7451951.jpeg?auto=compress&cs=tinysrgb&w=900':
    CATEGORIES.find((c) => c.id === 'general-store')?.image || '',
};

async function fileToOptimizedBase64(file: File): Promise<string> {
  // Small images (< 2.5MB) pass straight through without canvas re-encoding
  if (file.size <= 2.5 * 1024 * 1024) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.readAsDataURL(file);
    });
  }

  // Downscale oversized smartphone camera photos cleanly so upload always succeeds
  return new Promise<string>((resolve, reject) => {
    const imgUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1800;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(imgUrl);
          reject(new Error('Could not prepare image for upload.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
        URL.revokeObjectURL(imgUrl);
        resolve(dataUrl);
      } catch (e) {
        URL.revokeObjectURL(imgUrl);
        reject(e instanceof Error ? e : new Error('Failed to process image.'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(imgUrl);
      reject(new Error('Could not decode selected image.'));
    };
    img.src = imgUrl;
  });
}

async function fileToCompactFirestoreDataUrl(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const imgUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(imgUrl);
          reject(new Error('Could not initialize image processor.'));
          return;
        }

        const testWebp = canvas.toDataURL('image/webp');
        const mime = testWebp.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';

        const passes = [
          {maxDim: 1080, quality: 0.82},
          {maxDim: 900, quality: 0.74},
          {maxDim: 760, quality: 0.66},
          {maxDim: 640, quality: 0.58},
        ];

        let best = '';
        for (const pass of passes) {
          const scale = Math.min(1, pass.maxDim / Math.max(img.width, img.height));
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          best = canvas.toDataURL(mime, pass.quality);
          if (best.length <= 115_000) {
            break;
          }
        }

        URL.revokeObjectURL(imgUrl);
        resolve(best);
      } catch (e) {
        URL.revokeObjectURL(imgUrl);
        reject(e instanceof Error ? e : new Error('Failed to optimize photo.'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(imgUrl);
      reject(new Error('Could not decode selected image file.'));
    };
    img.src = imgUrl;
  });
}

export function StoreProvider({children}: {children: React.ReactNode}) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [categories, setCategories] = useState<CategoryMeta[]>(CATEGORIES);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(HERO_SLIDES);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(TESTIMONIALS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [loadingStore, setLoadingStore] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const autoInitDoneRef = useRef(false);

  const isAdmin = Boolean(user && user.uid === ADMIN_UID);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshStoreData = useCallback(async () => {
    setLoadingStore(true);
    try {
      const [prodSnap, catSnap, slideSnap, testSnap, srvSnap, settingsSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(150))),
        getDocs(query(collection(db, 'categories'), limit(50))),
        getDocs(query(collection(db, 'heroSlides'), limit(20))),
        getDocs(query(collection(db, 'testimonials'), limit(30))),
        getDocs(query(collection(db, 'services'), limit(30))),
        getDoc(doc(db, 'storeSettings', 'main')),
      ]);

      if (!prodSnap.empty) {
        const list = prodSnap.docs
          .filter((d) => !LEGACY_DUMMY_PRODUCT_IDS.has(d.id))
          .map((d) => {
            const data = d.data() as Product;
            return {
              ...data,
              id: d.id,
              description: normalizeCitySpelling(data.description),
              highlights: (data.highlights || []).map((h) => normalizeCitySpelling(h)),
            };
          });
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setProducts(list);
      } else {
        setProducts(PRODUCTS);
      }

      if (!catSnap.empty) {
        const list = catSnap.docs.map((d) => {
          const data = d.data() as CategoryMeta & {sortOrder?: number};
          return {
            ...data,
            id: d.id,
            image: LEGACY_CATEGORY_IMAGES[data.image] || data.image,
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        const allTab: CategoryMeta = CATEGORIES[0];
        setCategories([allTab, ...list.filter((c) => c.id !== 'all')]);
      } else {
        setCategories(CATEGORIES);
      }

      if (!slideSnap.empty) {
        const list = slideSnap.docs.map((d) => {
          const data = d.data() as HeroSlide;
          return {
            ...data,
            id: d.id,
            image: LEGACY_SLIDE_IMAGES[data.image] || data.image,
            subtitle: normalizeCitySpelling(data.subtitle),
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setHeroSlides(list);
      } else {
        setHeroSlides(HERO_SLIDES);
      }

      if (!testSnap.empty) {
        const list = testSnap.docs.map((d) => {
          const data = d.data() as Testimonial;
          return {
            ...data,
            id: d.id,
            role: normalizeCitySpelling(data.role),
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setTestimonials(list);
      } else {
        setTestimonials(TESTIMONIALS);
      }

      if (!srvSnap.empty) {
        const list = srvSnap.docs.map((d) => {
          const data = d.data() as ServiceItem;
          return {
            ...data,
            id: d.id,
            title: normalizeCitySpelling(data.title),
            description: normalizeCitySpelling(data.description),
            highlights: (data.highlights || []).map((h) => normalizeCitySpelling(h)),
          };
        });
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setServices(list);
      } else {
        setServices(DEFAULT_SERVICES);
      }

      if (settingsSnap.exists()) {
        const raw = settingsSnap.data() as Partial<StoreSettings>;
        const legacyAbout =
          raw.aboutImage ===
          'https://images.pexels.com/photos/5498225/pexels-photo-5498225.jpeg?auto=compress&cs=tinysrgb&w=1200'
            ? DEFAULT_SETTINGS.aboutImage
            : raw.aboutImage;
        setSettings({
          ...DEFAULT_SETTINGS,
          ...raw,
          address: normalizeCitySpelling(raw.address || DEFAULT_SETTINGS.address),
          shortAddress: normalizeCitySpelling(raw.shortAddress || DEFAULT_SETTINGS.shortAddress),
          aboutBodyOne: normalizeCitySpelling(raw.aboutBodyOne || DEFAULT_SETTINGS.aboutBodyOne),
          aboutImage: legacyAbout || DEFAULT_SETTINGS.aboutImage,
          marqueeItems: (raw.marqueeItems || DEFAULT_SETTINGS.marqueeItems).map((m) => ({
            ...m,
            label: normalizeCitySpelling(m.label),
          })),
        });
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (err) {
      console.warn('Storefront Firestore read notice:', err);
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

  // Silently ensure Firestore collections exist when admin signs in so mutations never fall back to local defaults
  const ensureCollectionPopulated = useCallback(
    async (target: 'categories' | 'heroSlides' | 'testimonials' | 'services') => {
      if (!isAdmin) return;
      const snap = await getDocs(query(collection(db, target), limit(1)));
      if (!snap.empty) return;

      const batch = writeBatch(db);
      if (target === 'categories') {
        CATEGORIES.filter((c) => c.id !== 'all').forEach((c, idx) => {
          batch.set(doc(db, 'categories', c.id), {...c, sortOrder: idx + 1});
        });
      } else if (target === 'heroSlides') {
        HERO_SLIDES.forEach((s, idx) => {
          batch.set(doc(db, 'heroSlides', s.id), {...s, sortOrder: idx + 1});
        });
      } else if (target === 'testimonials') {
        TESTIMONIALS.forEach((t, idx) => {
          batch.set(doc(db, 'testimonials', t.id), {...t, sortOrder: idx + 1});
        });
      } else if (target === 'services') {
        DEFAULT_SERVICES.forEach((s, idx) => {
          batch.set(doc(db, 'services', s.id), {...s, sortOrder: idx + 1});
        });
      }
      await batch.commit();
    },
    [isAdmin],
  );

  // Silent initial Firestore bootstrap for Admin on first login (no Sync UI button needed)
  useEffect(() => {
    if (!isAdmin || autoInitDoneRef.current) return;
    autoInitDoneRef.current = true;

    (async () => {
      try {
        const [catSnap, slideSnap, testSnap, srvSnap, settingsSnap] = await Promise.all([
          getDocs(query(collection(db, 'categories'), limit(1))),
          getDocs(query(collection(db, 'heroSlides'), limit(1))),
          getDocs(query(collection(db, 'testimonials'), limit(1))),
          getDocs(query(collection(db, 'services'), limit(1))),
          getDoc(doc(db, 'storeSettings', 'main')),
        ]);

        const needsAny =
          catSnap.empty ||
          slideSnap.empty ||
          testSnap.empty ||
          srvSnap.empty ||
          !settingsSnap.exists();

        if (needsAny) {
          const batch = writeBatch(db);
          if (catSnap.empty) {
            CATEGORIES.filter((c) => c.id !== 'all').forEach((c, idx) => {
              batch.set(doc(db, 'categories', c.id), {...c, sortOrder: idx + 1});
            });
          }
          if (slideSnap.empty) {
            HERO_SLIDES.forEach((s, idx) => {
              batch.set(doc(db, 'heroSlides', s.id), {...s, sortOrder: idx + 1});
            });
          }
          if (testSnap.empty) {
            TESTIMONIALS.forEach((t, idx) => {
              batch.set(doc(db, 'testimonials', t.id), {...t, sortOrder: idx + 1});
            });
          }
          if (srvSnap.empty) {
            DEFAULT_SERVICES.forEach((s, idx) => {
              batch.set(doc(db, 'services', s.id), {...s, sortOrder: idx + 1});
            });
          }
          if (!settingsSnap.exists()) {
            batch.set(doc(db, 'storeSettings', 'main'), DEFAULT_SETTINGS);
          }
          await batch.commit();
        }

        // Silently remove any legacy starter dummy product docs from Firestore once
        const allProdSnap = await getDocs(collection(db, 'products'));
        const dummyDocs = allProdSnap.docs.filter((d) => LEGACY_DUMMY_PRODUCT_IDS.has(d.id));
        if (dummyDocs.length > 0) {
          const delBatch = writeBatch(db);
          dummyDocs.forEach((d) => delBatch.delete(d.ref));
          await delBatch.commit();
        }

        if (needsAny || dummyDocs.length > 0) {
          await refreshStoreData();
        }
      } catch (err) {
        console.warn('Silent Firestore initialization notice:', err);
      }
    })();
  }, [isAdmin, refreshStoreData]);

  const loginAdmin = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (cred.user.uid !== ADMIN_UID) {
      await signOut(auth);
      throw new Error('Access denied: This account does not have Admin permissions.');
    }
  };

  const logoutAdmin = async () => {
    await signOut(auth);
  };

  const submitOrder = async (payload: NewOrderPayload): Promise<string> => {
    const orderId = makeDocId('ord');
    const cleanItems = payload.items.slice(0, 50).map((item) => ({
      productId: String(item.productId).slice(0, 100),
      name: String(item.name).slice(0, 180),
      variantLabel: String(item.variantLabel).slice(0, 120),
      unitPrice: Number(item.unitPrice) || 0,
      quantity: Math.max(1, Math.min(999, Number(item.quantity) || 1)),
    }));

    const docBody: Record<string, unknown> = {
      orderNumber: payload.orderNumber.slice(0, 40),
      customerName: payload.customerName.trim().slice(0, 120),
      phone: payload.phone.trim().slice(0, 40),
      city: payload.city.trim().slice(0, 80),
      address: payload.address.trim().slice(0, 400),
      items: cleanItems,
      subtotal: Number(payload.subtotal),
      deliveryFee: Number(payload.deliveryFee),
      total: Number(payload.total),
      status: 'Pending',
      createdAt: serverTimestamp(),
    };
    if (payload.notes && payload.notes.trim()) {
      docBody.notes = payload.notes.trim().slice(0, 400);
    }

    try {
      await setDoc(doc(db, 'orders', orderId), docBody);
      return orderId;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
    }
  };

  const submitInquiry = async (payload: NewInquiryPayload): Promise<string> => {
    const inquiryId = makeDocId('inq');
    const docBody: Record<string, unknown> = {
      source: payload.source,
      name: payload.name.trim().slice(0, 120),
      phone: payload.phone.trim().slice(0, 40),
      message: payload.message.trim().slice(0, 1500),
      status: 'New',
      createdAt: serverTimestamp(),
    };
    if (payload.subject && payload.subject.trim()) {
      docBody.subject = payload.subject.trim().slice(0, 160);
    }

    try {
      await setDoc(doc(db, 'inquiries', inquiryId), docBody);
      return inquiryId;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `inquiries/${inquiryId}`);
    }
  };

  const saveProduct = async (product: Product) => {
    if (!isAdmin) throw new Error('Admin login required.');
    const rawId = product.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
    const docId = rawId || makeDocId('prod');
    const normalizedGallery = (product.gallery || []).map((g) => ({
      ...g,
      fallback: g.src.startsWith('data:') ? '' : g.fallback || g.src,
    }));
    const cleanData: Product = {
      ...product,
      id: docId,
      slug: product.slug.trim() || docId,
      name: product.name.trim(),
      fallbackImage: product.image.startsWith('data:') ? '' : product.fallbackImage,
      gallery: normalizedGallery,
      subcategory: product.subcategory?.trim() || '',
      subcategoryLabel: product.subcategoryLabel?.trim() || '',
      price: Number(product.price) || 0,
      sortOrder: product.sortOrder ?? products.length + 1,
    };
    if (cleanData.compareAtPrice === undefined || Number.isNaN(cleanData.compareAtPrice)) {
      delete cleanData.compareAtPrice;
    }
    const serializedSize = new Blob([JSON.stringify(cleanData)]).size;
    if (serializedSize > 950_000) {
      throw new Error(
        'Product photos exceed the single-item size limit. Please upload up to 6 photos per product or configure IMGBB_API_KEY on the server.',
      );
    }
    try {
      await setDoc(doc(db, 'products', docId), cleanData);
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${docId}`);
    }
  };

  const duplicateProduct = async (source: Product): Promise<Product> => {
    if (!isAdmin) throw new Error('Admin login required.');
    const docId = makeDocId('prod');
    const randSuffix = Math.random().toString(36).slice(2, 6);
    const copyData: Product = {
      ...source,
      id: docId,
      name: `${source.name} (Copy)`,
      slug: `${source.slug.replace(/-copy-[a-z0-9]+$/i, '')}-copy-${randSuffix}`,
      subcategory: source.subcategory || '',
      subcategoryLabel: source.subcategoryLabel || '',
      sortOrder: (source.sortOrder ?? products.length) + 1,
    };
    if (copyData.compareAtPrice === undefined || Number.isNaN(copyData.compareAtPrice)) {
      delete copyData.compareAtPrice;
    }
    try {
      await setDoc(doc(db, 'products', docId), copyData);
      await refreshStoreData();
      return copyData;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${docId}`);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await deleteDoc(doc(db, 'products', id));
      setProducts((prev) => prev.filter((p) => p.id !== id));
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    }
  };

  const deleteAllProducts = async (): Promise<number> => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      const snap = await getDocs(collection(db, 'products'));
      if (snap.empty) {
        setProducts([]);
        return 0;
      }
      const docs = snap.docs;
      for (let i = 0; i < docs.length; i += 400) {
        const chunk = docs.slice(i, i + 400);
        const batch = writeBatch(db);
        chunk.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
      setProducts([]);
      return docs.length;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'products/*');
    }
  };

  const saveCategory = async (category: CategoryMeta & {sortOrder?: number}) => {
    if (!isAdmin) throw new Error('Admin login required.');
    await ensureCollectionPopulated('categories');
    const docId = category.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-') || makeDocId('cat');
    const payload: CategoryMeta & {sortOrder?: number} = {
      ...category,
      id: docId,
      parentId: category.parentId?.trim() || '',
      sortOrder: category.sortOrder ?? categories.length,
    };
    try {
      await setDoc(doc(db, 'categories', docId), payload);
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${docId}`);
    }
  };

  const deleteCategory = async (id: string) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await ensureCollectionPopulated('categories');
      await deleteDoc(doc(db, 'categories', id));
      setCategories((prev) => prev.filter((c) => c.id !== id));
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
    }
  };

  const saveHeroSlide = async (slide: HeroSlide) => {
    if (!isAdmin) throw new Error('Admin login required.');
    await ensureCollectionPopulated('heroSlides');
    const docId = slide.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-') || makeDocId('slide');
    try {
      await setDoc(doc(db, 'heroSlides', docId), {
        ...slide,
        id: docId,
        sortOrder: slide.sortOrder ?? heroSlides.length + 1,
      });
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `heroSlides/${docId}`);
    }
  };

  const deleteHeroSlide = async (id: string) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await ensureCollectionPopulated('heroSlides');
      await deleteDoc(doc(db, 'heroSlides', id));
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `heroSlides/${id}`);
    }
  };

  const saveTestimonial = async (item: Testimonial) => {
    if (!isAdmin) throw new Error('Admin login required.');
    await ensureCollectionPopulated('testimonials');
    const docId = item.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-') || makeDocId('test');
    try {
      await setDoc(doc(db, 'testimonials', docId), {
        ...item,
        id: docId,
        sortOrder: item.sortOrder ?? testimonials.length + 1,
      });
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `testimonials/${docId}`);
    }
  };

  const deleteTestimonial = async (id: string) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await ensureCollectionPopulated('testimonials');
      await deleteDoc(doc(db, 'testimonials', id));
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `testimonials/${id}`);
    }
  };

  const saveService = async (item: ServiceItem) => {
    if (!isAdmin) throw new Error('Admin login required.');
    await ensureCollectionPopulated('services');
    const docId = item.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-') || makeDocId('srv');
    try {
      await setDoc(doc(db, 'services', docId), {
        ...item,
        id: docId,
        sortOrder: item.sortOrder ?? services.length + 1,
      });
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `services/${docId}`);
    }
  };

  const deleteService = async (id: string) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await ensureCollectionPopulated('services');
      await deleteDoc(doc(db, 'services', id));
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
    }
  };

  const saveSettings = async (next: StoreSettings) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await setDoc(doc(db, 'storeSettings', 'main'), next);
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'storeSettings/main');
    }
  };

  const fetchAdminOrders = useCallback(async (): Promise<OrderRecord[]> => {
    if (!isAdmin) return [];
    try {
      const snap = await getDocs(
        query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100)),
      );
      return snap.docs.map((d) => ({...(d.data() as Omit<OrderRecord, 'id'>), id: d.id}));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    }
  }, [isAdmin]);

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await updateDoc(doc(db, 'orders', id), {status});
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${id}`);
    }
  };

  const deleteOrder = async (id: string) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await deleteDoc(doc(db, 'orders', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `orders/${id}`);
    }
  };

  const fetchAdminInquiries = useCallback(async (): Promise<InquiryRecord[]> => {
    if (!isAdmin) return [];
    try {
      const snap = await getDocs(
        query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100)),
      );
      return snap.docs.map((d) => ({...(d.data() as Omit<InquiryRecord, 'id'>), id: d.id}));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'inquiries');
    }
  }, [isAdmin]);

  const updateInquiryStatus = async (id: string, status: InquiryStatus) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await updateDoc(doc(db, 'inquiries', id), {status});
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await deleteDoc(doc(db, 'inquiries', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `inquiries/${id}`);
    }
  };

  const uploadImageToImgBB = async (file: File): Promise<string> => {
    if (!auth.currentUser || auth.currentUser.uid !== ADMIN_UID) {
      throw new Error('Admin authentication required for image upload.');
    }

    if (!file.type.startsWith('image/')) {
      throw new Error('Please choose a valid image file (JPG, PNG, WEBP).');
    }

    if (file.size > 20 * 1024 * 1024) {
      throw new Error('Image size must be under 20 MB.');
    }

    // 1. Try server-side ImgBB proxy when Node backend + IMGBB_API_KEY secret are configured
    try {
      const token = await auth.currentUser.getIdToken();
      const base64 = await fileToOptimizedBase64(file);

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          imageBase64: base64,
          name: file.name.replace(/\.[^.]+$/, ''),
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = (await response.json()) as {url?: string};
        if (response.ok && json.url) {
          return json.url;
        }
      }
    } catch {
      // Static hosting (Hostinger) or unavailable /api proxy falls through cleanly
    }

    // 2. Automatic compact WebP/JPEG photo saved directly in Firestore (no Storage or env vars needed on Hostinger)
    return await fileToCompactFirestoreDataUrl(file);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        heroSlides,
        testimonials,
        services,
        settings,
        loadingStore,
        user,
        authReady,
        isAdmin,
        loginAdmin,
        logoutAdmin,
        refreshStoreData,
        submitOrder,
        submitInquiry,
        saveProduct,
        duplicateProduct,
        deleteProduct,
        deleteAllProducts,
        saveCategory,
        deleteCategory,
        saveHeroSlide,
        deleteHeroSlide,
        saveTestimonial,
        deleteTestimonial,
        saveService,
        deleteService,
        saveSettings,
        fetchAdminOrders,
        updateOrderStatus,
        deleteOrder,
        fetchAdminInquiries,
        updateInquiryStatus,
        deleteInquiry,
        uploadImageToImgBB,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
