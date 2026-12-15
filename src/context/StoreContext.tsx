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
import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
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
  isSeededInFirestore: boolean;

  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;

  refreshStoreData: () => Promise<void>;
  submitOrder: (payload: NewOrderPayload) => Promise<string>;
  submitInquiry: (payload: NewInquiryPayload) => Promise<string>;

  // Admin Operations
  seedInitialStoreToFirestore: () => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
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

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function StoreProvider({children}: {children: React.ReactNode}) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [categories, setCategories] = useState<CategoryMeta[]>(CATEGORIES);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(HERO_SLIDES);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(TESTIMONIALS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [loadingStore, setLoadingStore] = useState(true);
  const [isSeededInFirestore, setIsSeededInFirestore] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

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

      const hasProducts = !prodSnap.empty;
      const hasSettings = settingsSnap.exists();
      setIsSeededInFirestore(hasProducts || hasSettings);

      if (!prodSnap.empty) {
        const list = prodSnap.docs.map((d) => ({...(d.data() as Product), id: d.id}));
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setProducts(list);
      } else {
        setProducts(PRODUCTS);
      }

      if (!catSnap.empty) {
        const list = catSnap.docs.map((d) => ({
          ...(d.data() as CategoryMeta & {sortOrder?: number}),
          id: d.id,
        }));
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        const allTab: CategoryMeta = CATEGORIES[0];
        setCategories([allTab, ...list.filter((c) => c.id !== 'all')]);
      } else {
        setCategories(CATEGORIES);
      }

      if (!slideSnap.empty) {
        const list = slideSnap.docs.map((d) => ({...(d.data() as HeroSlide), id: d.id}));
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setHeroSlides(list);
      } else {
        setHeroSlides(HERO_SLIDES);
      }

      if (!testSnap.empty) {
        const list = testSnap.docs.map((d) => ({...(d.data() as Testimonial), id: d.id}));
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setTestimonials(list);
      } else {
        setTestimonials(TESTIMONIALS);
      }

      if (!srvSnap.empty) {
        const list = srvSnap.docs.map((d) => ({...(d.data() as ServiceItem), id: d.id}));
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setServices(list);
      } else {
        setServices(DEFAULT_SERVICES);
      }

      if (settingsSnap.exists()) {
        setSettings({...DEFAULT_SETTINGS, ...(settingsSnap.data() as Partial<StoreSettings>)});
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (err) {
      // If Firestore rules aren't updated yet by the user, keep defaults cleanly without crashing UI
      console.warn('Storefront Firestore read notice:', err);
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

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

  const seedInitialStoreToFirestore = async () => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      const batch = writeBatch(db);

      PRODUCTS.forEach((p, idx) => {
        batch.set(doc(db, 'products', p.id), {...p, sortOrder: idx + 1});
      });

      CATEGORIES.filter((c) => c.id !== 'all').forEach((c, idx) => {
        batch.set(doc(db, 'categories', c.id), {...c, sortOrder: idx + 1});
      });

      HERO_SLIDES.forEach((s, idx) => {
        batch.set(doc(db, 'heroSlides', s.id), {...s, sortOrder: idx + 1});
      });

      TESTIMONIALS.forEach((t, idx) => {
        batch.set(doc(db, 'testimonials', t.id), {...t, sortOrder: idx + 1});
      });

      DEFAULT_SERVICES.forEach((s, idx) => {
        batch.set(doc(db, 'services', s.id), {...s, sortOrder: idx + 1});
      });

      batch.set(doc(db, 'storeSettings', 'main'), DEFAULT_SETTINGS);

      await batch.commit();
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
    }
  };

  const saveProduct = async (product: Product) => {
    if (!isAdmin) throw new Error('Admin login required.');
    const docId = product.id || makeDocId('prod');
    const cleanData: Product = {
      ...product,
      id: docId,
      slug: product.slug.trim() || docId,
      name: product.name.trim(),
      price: Number(product.price) || 0,
      sortOrder: product.sortOrder ?? products.length + 1,
    };
    try {
      await setDoc(doc(db, 'products', docId), cleanData);
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${docId}`);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await deleteDoc(doc(db, 'products', id));
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    }
  };

  const saveCategory = async (category: CategoryMeta & {sortOrder?: number}) => {
    if (!isAdmin) throw new Error('Admin login required.');
    const docId = category.id || makeDocId('cat');
    try {
      await setDoc(doc(db, 'categories', docId), {
        ...category,
        id: docId,
        sortOrder: category.sortOrder ?? categories.length,
      });
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${docId}`);
    }
  };

  const deleteCategory = async (id: string) => {
    if (!isAdmin) throw new Error('Admin login required.');
    try {
      await deleteDoc(doc(db, 'categories', id));
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
    }
  };

  const saveHeroSlide = async (slide: HeroSlide) => {
    if (!isAdmin) throw new Error('Admin login required.');
    const docId = slide.id || makeDocId('slide');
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
      await deleteDoc(doc(db, 'heroSlides', id));
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `heroSlides/${id}`);
    }
  };

  const saveTestimonial = async (item: Testimonial) => {
    if (!isAdmin) throw new Error('Admin login required.');
    const docId = item.id || makeDocId('test');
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
      await deleteDoc(doc(db, 'testimonials', id));
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `testimonials/${id}`);
    }
  };

  const saveService = async (item: ServiceItem) => {
    if (!isAdmin) throw new Error('Admin login required.');
    const docId = item.id || makeDocId('srv');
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
    const token = await auth.currentUser.getIdToken();
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.readAsDataURL(file);
    });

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

    const json = (await response.json()) as {url?: string; error?: string};
    if (!response.ok || !json.url) {
      throw new Error(json.error || 'Image upload failed.');
    }
    return json.url;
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
        isSeededInFirestore,
        user,
        authReady,
        isAdmin,
        loginAdmin,
        logoutAdmin,
        refreshStoreData,
        submitOrder,
        submitInquiry,
        seedInitialStoreToFirestore,
        saveProduct,
        deleteProduct,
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
