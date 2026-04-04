import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { BooksProvider } from './context/BooksContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { OrdersProvider } from './context/OrdersContext';
import { WishlistProvider } from './context/WishlistContext';
import { NotificationProvider } from './context/NotificationContext';
import { CouponProvider } from './context/CouponContext';
import { NewsProvider } from './context/NewsContext';
import { StorePage } from './pages/StorePage';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { BookDetailsPage } from './pages/BookDetailsPage';
import { NewsDetailsPage } from './pages/NewsDetailsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { OrdersPage } from './pages/OrdersPage';
import { WishlistPage } from './pages/WishlistPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { CouponsPage } from './pages/CouponsPage';
import { Toaster } from 'sonner';

const GOOGLE_CLIENT_ID = ((import.meta as any).env.VITE_GOOGLE_CLIENT_ID as string) || '';

function AdminRoute() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || user?.role !== 'admin') return <Navigate to="/" replace />;
  return <AdminPage />;
}

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <BooksProvider>
              <NewsProvider>
                <WishlistProvider>
                  <OrdersProvider>
                    <CouponProvider>
                      <Toaster position="top-center" richColors />
                      <Routes>
                        <Route path="/" element={<StorePage />} />
                        <Route path="/book/:id" element={<BookDetailsPage />} />
                        <Route path="/news/:id" element={<NewsDetailsPage />} />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/coupons" element={<CouponsPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/orders" element={<OrdersPage />} />
                        <Route path="/wishlist" element={<WishlistPage />} />
                        <Route path="/notifications" element={<NotificationsPage />} />
                        <Route path="/admin" element={<AdminRoute />} />
                      </Routes>
                    </CouponProvider>
                  </OrdersProvider>
                </WishlistProvider>
              </NewsProvider>
            </BooksProvider>
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}

export default App;