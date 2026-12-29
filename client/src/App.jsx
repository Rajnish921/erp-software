import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { WebsiteProvider } from './context/WebsiteContext';
import { AuthProvider, useAuth } from './context/AuthContext';

import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import FeaturesPage from './pages/FeaturesPage';
import UserPanelsPage from './pages/UserPanelsPage';
import DownloadPage from './pages/DownloadPage';
import PricingPage from './pages/PricingPage';
import DemoPage from './pages/DemoPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ResourcesPage from './pages/ResourcesPage';
import BlogListPage from './pages/BlogListPage';
import BlogDetailPage from './pages/BlogDetailPage';
import SupportPage from './pages/SupportPage';
import SolutionLandingPage from './pages/SolutionLandingPage';
import LegalPage from './pages/LegalPage';
import NotFoundPage from './pages/NotFoundPage';

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));

function ProtectedAdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 text-white flex items-center justify-center text-sm">
        Verifying admin session...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <WebsiteProvider>
      <AuthProvider>
        <Suspense
          fallback={
            <div className="min-h-screen bg-navy-950 text-slate-300 flex items-center justify-center text-sm">
              Loading iDigiCampus...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product" element={<ProductPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/user-panels" element={<UserPanelsPage />} />
            <Route path="/download" element={<DownloadPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/demo" element={<DemoPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/solutions/:slug" element={<SolutionLandingPage />} />

            <Route path="/privacy-policy" element={<LegalPage docKey="privacyPolicy" />} />
            <Route path="/terms-and-conditions" element={<LegalPage docKey="termsAndConditions" />} />
            <Route path="/cookie-policy" element={<LegalPage docKey="cookiePolicy" />} />
            <Route path="/refund-policy" element={<LegalPage docKey="refundPolicy" />} />
            <Route path="/data-protection" element={<LegalPage docKey="dataProtection" />} />
            <Route path="/software-license" element={<LegalPage docKey="softwareLicense" />} />

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin/*"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboardPage />
                </ProtectedAdminRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </WebsiteProvider>
  );
}
