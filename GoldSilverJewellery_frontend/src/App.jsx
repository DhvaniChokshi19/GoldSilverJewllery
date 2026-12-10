import React, { useState, useEffect, useCallback, Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { LanguageProvider } from "./context/LanguageContext";
import Header from "./Components/Header";
import Footer from "./Components/Footer";
import HomePage from "./Pages/HomePage";
import PriceCalculator from "./Components/PriceCalculator";
import OldGoldCalculator from "./Components/OldGoldCalculator";
import WhatsAppSticker from "./Components/WhatsAppSticker";
import axiosInstance from "./api/axios";
import { SITE_CONFIG } from "./config/siteConfig";

// Lazy-loaded routes for optimal initial bundle size and performance
const ProductCatalog = lazy(() => import("./Pages/ProductCatalog"));
const ProductDetails = lazy(() => import("./Pages/ProductDetails"));
const BespokeOrder = lazy(() => import("./Pages/BespokeOrder"));
const OurShopPage = lazy(() => import("./Pages/OurShopPage"));
const SignupPage = lazy(() => import("./Pages/SignupPage"));
const LoginPage = lazy(() => import("./Pages/LoginPage"));
const AdminPanel = lazy(() => import("./Pages/admin/adminPanel"));

// Smooth scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
};

// Luxury minimal page loader
const PageFallback = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="w-9 h-9 rounded-full border-3 border-gold-200 border-t-gold-500 animate-spin" />
  </div>
);

const AppContent = ({ liveRates, onRefreshRates }) => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <div className="flex flex-col min-h-screen bg-ivory-canvas text-ink font-body selection:bg-gold-400 selection:text-white">
      <ScrollToTop />
      <Header liveRates={liveRates} onRefreshRates={onRefreshRates} />

      <main className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Core storefront routes */}
            <Route path="/" element={<HomePage liveRates={liveRates} />} />
            <Route path="/catalog" element={<ProductCatalog liveRates={liveRates} />} />
            <Route path="/goldjewellery" element={<ProductCatalog liveRates={liveRates} />} />
            <Route path="/silverjewellery" element={<ProductCatalog liveRates={liveRates} />} />
            <Route path="/product/:id" element={<ProductDetails liveRates={liveRates} />} />

            {/* Live Calculators */}
            <Route
              path="/price-calculator"
              element={
                <div className="py-12 px-4 max-w-5xl mx-auto">
                  <PriceCalculator initialRates={liveRates} />
                </div>
              }
            />
            <Route
              path="/old-gold-calculator"
              element={
                <div className="py-12 px-4 max-w-4xl mx-auto">
                  <OldGoldCalculator initialRates={liveRates} />
                </div>
              }
            />

            {/* Custom bespoke orders & showroom */}
            <Route path="/customorder" element={<BespokeOrder />} />
            <Route path="/our-shop" element={<OurShopPage />} />

            {/* Route aliases with clean redirect */}
            <Route path="/shop" element={<Navigate to="/our-shop" replace />} />
            <Route path="/contact" element={<Navigate to="/our-shop" replace />} />

            {/* Auth routes */}
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Admin console */}
            <Route path="/admin" element={<AdminPanel />} />

            {/* 404 Catch-all gracefully redirects to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      {!isAdmin && <Footer />}
      {!isAdmin && <WhatsAppSticker />}
    </div>
  );
};

const App = () => {
  const [liveRates, setLiveRates] = useState(SITE_CONFIG.defaultRates);

  const fetchRates = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get("api/rates/get");
      if (data?.success && data.data) {
        setLiveRates(data.data);
      }
    } catch {
      // Keep existing rates or fallback
    }
  }, []);

  useEffect(() => {
    fetchRates();
    // 60-second periodic poll to keep rates synchronized
    const intervalId = setInterval(fetchRates, 60000);
    return () => clearInterval(intervalId);
  }, [fetchRates]);

  return (
    <LanguageProvider>
      <BrowserRouter>
        <AppContent liveRates={liveRates} onRefreshRates={fetchRates} />
      </BrowserRouter>
    </LanguageProvider>
  );
};

export default App;
