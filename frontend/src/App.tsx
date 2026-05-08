import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import HomePage from './pages/HomePage';
import ListingsPage from './pages/ListingsPage';
import EnhancedListingsPage from './pages/EnhancedListingsPage';
import ListingDetailPage from './pages/ListingDetailPage';
import LoginPage from './pages/LoginPage';
import PostAdPage from './pages/PostAdPage';
import WishlistPage from './pages/WishlistPage';
import ChatPage from './pages/ChatPage';
import MyListingsPage from './pages/MyListingsPage';
import ArticlePage from './pages/ArticlePage';
import PropertySearchPage from './pages/PropertySearchPage';
import BuyPropertyPage from './pages/BuyPropertyPage';
import RentPropertyPage from './pages/RentPropertyPage';
import DashboardPage from './pages/DashboardPage';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminListings from './pages/admin/AdminListings';
import AdminReviews from './pages/admin/AdminReviews';
import AdminMessages from './pages/admin/AdminMessages';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSettings from './pages/admin/AdminSettings';
import AdminSubscriptions from './pages/admin/AdminSubscriptions';
import AdminPayments from './pages/admin/AdminPayments';
import AdminAddListingMenu from './pages/admin/AdminAddListingMenu';
import AdminAddProperty from './pages/admin/AdminAddProperty';
import AdminAddFurniture from './pages/admin/AdminAddFurniture';
import AdminAddServices from './pages/admin/AdminAddServices';
import AdminAddMaterials from './pages/admin/AdminAddMaterials';
import AdminOwnerManagement from './pages/admin/AdminOwnerManagement';
import AdminBuyRequests from './pages/admin/AdminBuyRequests';
import AdminVisitBookings from './pages/admin/AdminVisitBookings';
import AdminPropertyPurchases from './pages/admin/AdminPropertyPurchases';
import AdminKYC from './pages/admin/AdminKYC';
import AdminRentalManagement from './pages/admin/AdminRentalManagement';
import PropertyPurchaseDocuments from './pages/PropertyPurchaseDocuments';
import KYCPage from './pages/KYCPage';
import CleanBuyPropertyPage from './pages/CleanBuyPropertyPage';
import CleanRentPropertyPage from './pages/CleanRentPropertyPage';
import FurniturePage from './pages/FurniturePage';
import ElectronicsPage from './pages/ElectronicsPage';
import ServicesPage from './pages/ServicesPage';
import MaterialsPage from './pages/MaterialsPage';
import UserAccountPage from './pages/UserAccountPage';
import { useAuthStore } from './store/authStore';
import { useWishlistStore } from './store/wishlistStore';

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  const { loadUser, user } = useAuthStore();
  const { load } = useWishlistStore();

  useEffect(() => { loadUser(); }, []);
  useEffect(() => { if (user) load(); }, [user]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* Main Site - Core Features */}
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        <Route path="/buy-property" element={<Layout><CleanBuyPropertyPage /></Layout>} />
        <Route path="/property-rentals" element={<Layout><CleanRentPropertyPage /></Layout>} />
        <Route path="/furniture" element={<Layout><FurniturePage /></Layout>} />
        <Route path="/services" element={<Layout><ServicesPage /></Layout>} />
        <Route path="/materials" element={<Layout><MaterialsPage /></Layout>} />
        <Route path="/listings" element={<Layout><EnhancedListingsPage /></Layout>} />
        <Route path="/listing/:id" element={<Layout><ListingDetailPage /></Layout>} />
        <Route path="/account" element={<Layout><UserAccountPage /></Layout>} />
        <Route path="/purchase/:id/documents" element={<Layout><PropertyPurchaseDocuments /></Layout>} />
        <Route path="/kyc" element={<Layout><KYCPage /></Layout>} />
        <Route path="/post-ad" element={<Layout><PostAdPage /></Layout>} />
        <Route path="/wishlist" element={<Layout><WishlistPage /></Layout>} />
        <Route path="/chat" element={<Layout><ChatPage /></Layout>} />
        <Route path="/my-listings" element={<Layout><MyListingsPage /></Layout>} />
        <Route path="/articles/:slug" element={<Layout><ArticlePage /></Layout>} />

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="listings" element={<AdminListings />} />
          <Route path="listings/add" element={<AdminAddListingMenu />} />
          <Route path="listings/add/property" element={<AdminAddProperty />} />
          <Route path="listings/add/furniture" element={<AdminAddFurniture />} />
          <Route path="listings/add/services" element={<AdminAddServices />} />
          <Route path="listings/add/materials" element={<AdminAddMaterials />} />
          <Route path="buy-requests" element={<AdminBuyRequests />} />
          <Route path="subscriptions" element={<AdminSubscriptions />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="owners" element={<AdminOwnerManagement />} />
          <Route path="property-purchases" element={<AdminPropertyPurchases />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="visit-bookings" element={<AdminVisitBookings />} />
          <Route path="rentals" element={<AdminRentalManagement />} />
          <Route path="kyc" element={<AdminKYC />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

