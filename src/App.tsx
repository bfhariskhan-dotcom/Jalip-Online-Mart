import {useEffect} from 'react';
import {BrowserRouter, Navigate, Route, Routes, useLocation} from 'react-router-dom';
import {CartDrawer} from './components/CartDrawer';
import {CursorEffects} from './components/CursorEffects';
import {Footer} from './components/Footer';
import {Navbar} from './components/Navbar';
import {SeoAnalyticsManager} from './components/SeoAnalyticsManager';
import {WhatsAppFloat} from './components/WhatsAppFloat';
import {CartProvider} from './context/CartContext';
import {StoreProvider} from './context/StoreContext';
import {AboutPage} from './pages/AboutPage';
import {AdminPage} from './pages/AdminPage';
import {CheckoutPage} from './pages/CheckoutPage';
import {ContactPage} from './pages/ContactPage';
import {HomePage} from './pages/HomePage';
import {NotFoundPage} from './pages/NotFoundPage';
import {ProductDetailPage} from './pages/ProductDetailPage';
import {ServicesPage} from './pages/ServicesPage';
import {ShopPage} from './pages/ShopPage';

function ScrollToTop() {
  const {pathname, search} = useLocation();
  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <SeoAnalyticsManager />
          <CursorEffects />
          <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#141A18]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/home" element={<Navigate to="/" replace />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/shop/category/:categoryId" element={<ShopPage />} />
                <Route path="/shop/category/:categoryId/:subcategoryId" element={<ShopPage />} />
                <Route path="/products" element={<Navigate to="/shop" replace />} />
                <Route path="/product" element={<Navigate to="/shop" replace />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
            <CartDrawer />
            <WhatsAppFloat />
          </div>
        </BrowserRouter>
      </CartProvider>
    </StoreProvider>
  );
}
