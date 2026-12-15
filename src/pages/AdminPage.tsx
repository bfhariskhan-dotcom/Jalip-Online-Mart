import {
  ArrowLeft,
  Database,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  RefreshCw,
  Settings,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import {FormEvent, useCallback, useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {AdminCatalogTab} from '../components/admin/AdminCatalogTab';
import {AdminContentTab} from '../components/admin/AdminContentTab';
import {AdminInquiriesTab} from '../components/admin/AdminInquiriesTab';
import {AdminOrdersTab} from '../components/admin/AdminOrdersTab';
import {AdminSettingsTab} from '../components/admin/AdminSettingsTab';
import {DocumentMeta} from '../components/DocumentMeta';
import {useStore} from '../context/StoreContext';
import {formatPKR, InquiryRecord, OrderRecord} from '../data/products';

type AdminTab = 'overview' | 'orders' | 'catalog' | 'content' | 'inquiries' | 'settings';

export function AdminPage() {
  const {
    products,
    categories,
    settings,
    isSeededInFirestore,
    authReady,
    isAdmin,
    loginAdmin,
    logoutAdmin,
    refreshStoreData,
    seedInitialStoreToFirestore,
    fetchAdminOrders,
    fetchAdminInquiries,
  } = useStore();

  // Login Form State (Strictly Email + Password only)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard State
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [seeding, setSeeding] = useState(false);

  const loadAdminRecords = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdminData(true);
    setAdminError('');
    try {
      const [ordList, inqList] = await Promise.all([fetchAdminOrders(), fetchAdminInquiries()]);
      setOrders(ordList);
      setInquiries(inqList);
    } catch (err) {
      setAdminError(
        err instanceof Error
          ? err.message
          : 'Could not read Orders/Inquiries from Firestore. Please check your Firestore rules.',
      );
    } finally {
      setLoadingAdminData(false);
    }
  }, [isAdmin, fetchAdminOrders, fetchAdminInquiries]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminRecords();
    }
  }, [isAdmin, loadAdminRecords]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setLoggingIn(true);
    setAuthError('');
    try {
      await loginAdmin(email, password);
      setPassword('');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Invalid admin email or password. Please try again.';
      setAuthError(message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSeedStore = async () => {
    setSeeding(true);
    setAdminError('');
    try {
      await seedInitialStoreToFirestore();
      await loadAdminRecords();
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Failed to publish initial store catalog to Firestore.',
      );
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center text-sm text-[#55615C]">
        Loading authentication...
      </div>
    );
  }

  // STRICT EMAIL + PASSWORD LOGIN ONLY (NO DEMO BUTTONS)
  if (!isAdmin) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
        <DocumentMeta
          title={`Admin Sign In – ${settings.brandName}`}
          description={`Restricted administration login for ${settings.brandName}.`}
        />

        <div className="rounded-lg border border-[#0B3B2E]/15 bg-white p-7 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#0B3B2E]/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#0B3B2E] text-[#D4A84B]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#141A18]">Admin Sign In</h1>
              <p className="text-xs text-[#55615C]">{settings.brandName} Control Panel</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#141A18] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#141A18] mb-1.5">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#141A18] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
              />
            </div>

            {authError && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-md bg-[#0B3B2E] px-5 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loggingIn ? 'Verifying...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 border-t border-[#0B3B2E]/10 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#55615C] hover:text-[#0B3B2E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // KPI Metrics
  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const newInquiriesCount = inquiries.filter((i) => i.status === 'New').length;
  const categoryCount = categories.filter((c) => c.id !== 'all').length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-6">
      <DocumentMeta
        title={`Admin Control Panel – ${settings.brandName}`}
        description={`Manage orders, products, categories, banners, services, testimonials, inquiries, and store settings for ${settings.brandName}.`}
      />

      {/* Admin Top Header Bar */}
      <div className="flex flex-col gap-4 rounded-lg border border-[#0B3B2E]/15 bg-[#0B3B2E] p-5 text-[#FAF8F4] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D4A84B]">
            Full Store Control Center
          </p>
          <h1 className="text-xl sm:text-2xl font-bold">{settings.brandName} Admin</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>View Store</span>
          </Link>
          <button
            type="button"
            onClick={async () => {
              await refreshStoreData();
              await loadAdminRecords();
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingAdminData ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#B8862D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#a37523] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* First-Time Firestore Seeding Prompt */}
      {!isSeededInFirestore && (
        <div className="flex flex-col gap-3 rounded-lg border border-[#B8862D] bg-[#F2EDE3] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[#141A18]">
              Initialize Your Live Firestore Database
            </p>
            <p className="text-xs text-[#47544F]">
              Click once to save the 30 store products, 6 categories, banners, services,
              testimonials, and store settings into Firestore so your edits sync everywhere.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSeedStore}
            disabled={seeding}
            className="inline-flex items-center gap-2 rounded-md bg-[#0B3B2E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#135342] shrink-0 cursor-pointer"
          >
            <Database className="h-4 w-4 text-[#D4A84B]" />
            <span>{seeding ? 'Publishing...' : 'Publish Store Data to Firestore'}</span>
          </button>
        </div>
      )}

      {adminError && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {adminError}
        </div>
      )}

      {/* Navigation Tabs */}
      <nav aria-label="Admin sections" className="flex flex-wrap gap-2 border-b border-[#0B3B2E]/12 pb-3">
        {(
          [
            {id: 'overview', label: 'Overview', icon: LayoutDashboard},
            {id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart},
            {id: 'catalog', label: 'Products & Categories', icon: Package},
            {id: 'content', label: 'Banners, Services & Reviews', icon: Layers},
            {id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare},
            {id: 'settings', label: 'Store Settings', icon: Settings},
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                  : 'border border-[#0B3B2E]/15 bg-white text-[#47544F] hover:bg-[#F2EDE3]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            <div className="rounded-lg border border-[#0B3B2E]/12 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#55615C]">
                Order Revenue
              </p>
              <p className="mt-2 font-sans text-xl sm:text-2xl font-bold tabular-nums text-[#0B3B2E]">
                {formatPKR(totalRevenue)}
              </p>
              <p className="mt-1 text-[11px] text-[#55615C]">From {orders.length} active orders</p>
            </div>

            <div className="rounded-lg border border-[#0B3B2E]/12 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#55615C]">
                Pending COD Orders
              </p>
              <p className="mt-2 font-sans text-xl sm:text-2xl font-bold tabular-nums text-[#B8862D]">
                {pendingOrdersCount}
              </p>
              <p className="mt-1 text-[11px] text-[#55615C]">Awaiting dispatch confirmation</p>
            </div>

            <div className="rounded-lg border border-[#0B3B2E]/12 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#55615C]">
                Catalog Items
              </p>
              <p className="mt-2 font-sans text-xl sm:text-2xl font-bold tabular-nums text-[#141A18]">
                {products.length}
              </p>
              <p className="mt-1 text-[11px] text-[#55615C]">Across {categoryCount} departments</p>
            </div>

            <div className="rounded-lg border border-[#0B3B2E]/12 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#55615C]">
                New Inquiries
              </p>
              <p className="mt-2 font-sans text-xl sm:text-2xl font-bold tabular-nums text-[#0B3B2E]">
                {newInquiriesCount}
              </p>
              <p className="mt-1 text-[11px] text-[#55615C]">Total messages: {inquiries.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="rounded-lg border border-[#0B3B2E]/12 bg-white p-5 text-left hover:border-[#0B3B2E]/35 transition-colors cursor-pointer"
            >
              <ShoppingCart className="h-5 w-5 text-[#0B3B2E]" />
              <h2 className="mt-3 text-base font-bold text-[#141A18]">Manage COD Orders</h2>
              <p className="mt-1 text-xs text-[#55615C]">
                Confirm, dispatch, WhatsApp customers, or update order status.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="rounded-lg border border-[#0B3B2E]/12 bg-white p-5 text-left hover:border-[#0B3B2E]/35 transition-colors cursor-pointer"
            >
              <Package className="h-5 w-5 text-[#B8862D]" />
              <h2 className="mt-3 text-base font-bold text-[#141A18]">
                Products &amp; ImgBB Upload
              </h2>
              <p className="mt-1 text-xs text-[#55615C]">
                Add new creams, cosmetics, laces, upload product photos directly to ImgBB, and edit
                prices.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('content')}
              className="rounded-lg border border-[#0B3B2E]/12 bg-white p-5 text-left hover:border-[#0B3B2E]/35 transition-colors cursor-pointer"
            >
              <Sparkles className="h-5 w-5 text-[#0B3B2E]" />
              <h2 className="mt-3 text-base font-bold text-[#141A18]">
                Banners, Marquee &amp; Reviews
              </h2>
              <p className="mt-1 text-xs text-[#55615C]">
                Update full-width hero slider banners, marquee bar, services, and customer reviews.
              </p>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <AdminOrdersTab orders={orders} loading={loadingAdminData} onRefresh={loadAdminRecords} />
      )}

      {activeTab === 'catalog' && <AdminCatalogTab />}

      {activeTab === 'content' && <AdminContentTab />}

      {activeTab === 'inquiries' && (
        <AdminInquiriesTab
          inquiries={inquiries}
          loading={loadingAdminData}
          onRefresh={loadAdminRecords}
        />
      )}

      {activeTab === 'settings' && <AdminSettingsTab />}
    </div>
  );
}
