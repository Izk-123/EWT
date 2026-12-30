// src/routes/PublicRoutes.jsx
import { Routes, Route } from 'react-router-dom'
import HomePage from '../pages/public_pages/HomePage.jsx'
import AboutUsPage from '../pages/public_pages/AboutUsPage'
import ClientsPage from '../pages/public_pages/ClientsPage'
import ServicesPage from '../pages/public_pages/ServicesPage'
import JobsPage from '../pages/public_pages/JobsPage'
import ContactPage from '../pages/public_pages/ContactPage'
import OurStoryPage from '../pages/public_pages/OurStoryPage'
import OurTeamPage from '../pages/public_pages/OurTeamPage.jsx'
import LanguagesPage from '../pages/public_pages/LanguagesPage.jsx'
import TermsOfServicePage from '../pages/public_pages/TermsOfServicePage.jsx'
import PrivacyPolicyPage from '../pages/public_pages/PrivacyPolicyPage.jsx'
import BlogPage from '../pages/public_pages/BlogPage.jsx'
import MilestonesPage from '../pages/public_pages/MilestonesPage.jsx'
import ArticleDetailPage from '../pages/public_pages/ArticleDetailPage.jsx'
import TranslatorPortalRegPage from '../pages/public_pages/TranslatorPortalRegPage.jsx'
import LoginPage from '../pages/public_pages/LoginPage.jsx'
import Header from '../components/common/Header'
import Footer from '../components/common/Footer'
import CompleteProfilePage from '../pages/public_pages/CompleteProfilePage.jsx'
import OurNewslettersPage from '../pages/public_pages/OurNewslettersPage.jsx'
import AnnouncementsPage from '../pages/public_pages/AnnouncementsPage.jsx'
import AnnouncementDetailPage from '../pages/public_pages/AnnouncementDetailPage.jsx'
import VerifyOtpPage from '../pages/public_pages/VerifyOtpPage.jsx'
import NotFoundPage from '../pages/public_pages/NotFoundPage'

function PublicRoutes() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about-us" element={<AboutUsPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/our-story" element={<OurStoryPage />} />
        <Route path="/our-team" element={<OurTeamPage />} />
        <Route path="/languages" element={<LanguagesPage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<ArticleDetailPage />} />
        <Route path="/our-newsletters" element={<OurNewslettersPage />} />
        <Route path="/milestones" element={<MilestonesPage />} />
        <Route path="/announcements" element={<AnnouncementsPage />} />
        <Route path="/announcements/:id" element={<AnnouncementDetailPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />

        {/* Catch‑all route for unmatched public paths */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Footer />
    </>
  );
}

export default PublicRoutes;