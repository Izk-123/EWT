import { Helmet } from 'react-helmet-async';          // ✅ ADDED
import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { AuthProvider } from './context/AuthContext';
import { TranslatorPortalProvider } from './context/TranslatorPortalContext';
import Header from "./components/common/Header";
import Footer from "./components/common/Footer";
import SessionTimeoutWarning from './components/common/SessionTimeoutWarning';

import HomePage from "./pages/public_pages/HomePage.jsx";
import AboutUsPage from "./pages/public_pages/AboutUsPage";
import ClientsPage from "./pages/public_pages/ClientsPage";
import ServicesPage from "./pages/public_pages/ServicesPage";
import JobsPage from "./pages/public_pages/JobsPage";
import ContactPage from "./pages/public_pages/ContactPage";
import OurStoryPage from "./pages/public_pages/OurStoryPage";
import OurTeamPage from "./pages/public_pages/OurTeamPage.jsx";
import LanguagesPage from "./pages/public_pages/LanguagesPage.jsx";
import TermsOfServicePage from "./pages/public_pages/TermsOfServicePage.jsx";
import PrivacyPolicyPage from "./pages/public_pages/PrivacyPolicyPage.jsx";
import OurNewslettersPage from "./pages/public_pages/OurNewslettersPage.jsx";
import LoginPage from './pages/public_pages/LoginPage';
import TranslatorPortalRegPage from './pages/public_pages/TranslatorPortalRegPage';
import BlogPage from './pages/public_pages/BlogPage.jsx';
import ArticleDetailPage from './pages/public_pages/ArticleDetailPage.jsx';
import PublicRoutes from './routes/PublicRoutes';
import PrivateRoutes from './routes/PrivateRoutes';
import TranslatorRoutes from './routes/TranslatorRoutes';

import "./App.css";

// ScrollToTop component
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }, [pathname]);

  return null;
}

function App() {
  return (
    <>
      {/* ✅ Global fallback title – only applies to pages without their own <Helmet><title> */}
      <Helmet defaultTitle="Earthwide Translations | Professional Language Services" />

      <ScrollToTop />
      <Routes>
        {/* Specific routes first – no header/footer */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/translator/register" element={<TranslatorPortalRegPage />} />

        {/* Translator portal – uses its own layout */}
        <Route path="/translator/*" element={<TranslatorRoutes />} />

        {/* Admin dashboard – uses its own layout */}
        <Route path="/dashboard/*" element={<PrivateRoutes />} />

        {/* Public routes (with header/footer) – catches everything else */}
        <Route path="/*" element={<PublicRoutes />} />
      </Routes>
      <SessionTimeoutWarning />
    </>
  );
}

export default App;