import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

import HomePage from './pages/HomePage';
import RoomsPage from './pages/RoomsPage';
import RoomDetailsPage from './pages/RoomDetailsPage';
import GalleryPage from './pages/GalleryPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import BookingPage from './pages/BookingPage';
import PaymentPage from './pages/PaymentPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import TrackBookingPage from './pages/TrackBookingPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import { PrivacyPolicyPage, TermsPage, CancellationPolicyPage } from './pages/PolicyPages';

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminDashboard }))
);
const AdminChannelManagerPage = lazy(() => import('./pages/admin/AdminChannelManagerPage'));
const AdminBookingsPage = lazy(() => import('./pages/admin/AdminBookingsPage'));
const AdminRoomsPage = lazy(() => import('./pages/admin/AdminRoomsPage'));
const AdminPaymentsPage = lazy(() => import('./pages/admin/AdminPaymentsPage'));

const App = () => (
  <HelmetProvider>
    <AuthProvider>
      <BookingProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingSpinner size="lg" className="min-h-screen" />}>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="rooms" element={<RoomsPage />} />
                <Route path="rooms/:id" element={<RoomDetailsPage />} />
                <Route path="gallery" element={<GalleryPage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="booking" element={<BookingPage />} />
                <Route path="booking/:id" element={<BookingPage />} />
                <Route path="payment" element={<PaymentPage />} />
                <Route path="booking-confirmation/:id" element={<BookingConfirmationPage />} />
                <Route path="track-booking" element={<TrackBookingPage />} />
                <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="terms" element={<TermsPage />} />
                <Route path="cancellation-policy" element={<CancellationPolicyPage />} />
              </Route>

              <Route path="login" element={<LoginPage />} />

              <Route
                path="admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="channel-manager" element={<AdminChannelManagerPage />} />
                <Route path="bookings" element={<AdminBookingsPage />} />
                <Route path="rooms" element={<AdminRoomsPage />} />
                <Route path="payments" element={<AdminPaymentsPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </BookingProvider>
    </AuthProvider>
  </HelmetProvider>
);

export default App;
