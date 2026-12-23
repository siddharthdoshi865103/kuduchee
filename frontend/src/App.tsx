import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ProtectedRoute } from './components/guards/ProtectedRoute';

// Layout Wrappers
import { StorefrontLayout } from './components/layouts/StorefrontLayout';
import { AdminLayout } from './components/layouts/AdminLayout';

// Eager Landing Page for Instant First Paint; Lazy Load Remaining Pages
import Home from './features/customer/pages/Home';
const Shop = lazy(() => import('./features/customer/pages/Shop'));
const ProductDetail = lazy(() => import('./features/customer/pages/ProductDetail'));
const Wishlist = lazy(() => import('./features/customer/pages/Wishlist'));
const Cart = lazy(() => import('./features/customer/pages/Cart'));
const Checkout = lazy(() => import('./features/customer/pages/Checkout'));
const OrderSuccess = lazy(() => import('./features/customer/pages/OrderSuccess'));
const OrderHistory = lazy(() => import('./features/customer/pages/OrderHistory'));
const Profile = lazy(() => import('./features/customer/pages/Profile'));
const CustomerLogin = lazy(() => import('./features/customer/pages/CustomerLogin'));
const CustomerRegister = lazy(() => import('./features/customer/pages/CustomerRegister'));
const AboutUs = lazy(() => import('./features/customer/pages/AboutUs'));
const ContactUs = lazy(() => import('./features/customer/pages/ContactUs'));

// Lazy Admin Pages
const AdminLogin = lazy(() => import('./features/admin/pages/AdminLogin'));
const AdminRegister = lazy(() => import('./features/admin/pages/AdminRegister'));
const AdminDashboard = lazy(() => import('./features/admin/pages/AdminDashboard'));
const AdminProducts = lazy(() => import('./features/admin/pages/AdminProducts'));
const AdminCategories = lazy(() => import('./features/admin/pages/AdminCategories'));
const AdminOrders = lazy(() => import('./features/admin/pages/AdminOrders'));
const AdminCancellations = lazy(() => import('./features/admin/pages/AdminCancellations'));
const AdminSettings = lazy(() => import('./features/admin/pages/AdminSettings'));
const AdminUsers = lazy(() => import('./features/admin/pages/AdminUsers'));
const AdminReviews = lazy(() => import('./features/admin/pages/AdminReviews'));
const AdminInquiries = lazy(() => import('./features/admin/pages/AdminInquiries'));

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const PageLoader = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3.5 bg-[#EFE8E2] text-charcoal">
    <div className="relative w-12 h-12 flex items-center justify-center">
      <div className="absolute inset-0 border-2 border-brass/30 border-t-brass rounded-full animate-spin" />
      <img src="/logos/logomark-brass.png" alt="Kuduchee" className="w-6 h-6 object-contain" />
    </div>
    <span className="text-[10px] uppercase tracking-[0.25em] text-mid-gray font-bold">Loading Kuduchee Studio</span>
  </div>
);

const App = () => {
  return (
    <MotionConfig reducedMotion="user">
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Customer Storefront Routes */}
                <Route path="/" element={<StorefrontLayout />}>
                  <Route index element={<Home />} />
                  <Route path="shop" element={<Shop />} />
                  <Route path="about" element={<AboutUs />} />
                  <Route path="contact" element={<ContactUs />} />
                  <Route path="product/:slug" element={<ProductDetail />} />
                  <Route path="login" element={<CustomerLogin />} />
                  <Route path="register" element={<CustomerRegister />} />

                  {/* Customer routes */}
                  <Route path="cart" element={<Cart />} />
                  <Route path="wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
                  <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                  <Route path="order-success/:order_id" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
                  <Route path="orders" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
                  <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                </Route>

                {/* Admin Login & Register */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/register" element={<AdminRegister />} />

                {/* Protected Admin Routes */}
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="cancellations" element={<AdminCancellations />} />
                  <Route path="reviews" element={<AdminReviews />} />
                  <Route path="inquiries" element={<AdminInquiries />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3200,
              style: {
                background: '#2D2D2D',
                color: '#EFE8E2',
                border: '1px solid rgba(194, 178, 128, 0.38)',
                fontSize: '13px',
                fontFamily: 'Space Grotesk, sans-serif',
                borderRadius: '14px',
                padding: '12px 16px',
                boxShadow: '0 16px 40px -10px rgba(45, 45, 45, 0.45)',
              },
              success: {
                iconTheme: { primary: '#A8BC8F', secondary: '#2D2D2D' },
              },
              error: {
                iconTheme: { primary: '#D69151', secondary: '#2D2D2D' },
              },
            }}
          />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
    </MotionConfig>
  );
};

export default App;
