import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslatorPortal } from '../context/TranslatorPortalContext';
import CompleteProfilePage from '../pages/public_pages/CompleteProfilePage';
import TranslatorHome from '../pages/TranslatorPortal/TranslatorHome';
import PersonalDetailsPage from '../pages/TranslatorPortal/PersonalDetailsPage';
import EducationAndExpertisePage from '../pages/TranslatorPortal/EducationAndExpertisePage';
import LanguagesRatesPage from '../pages/TranslatorPortal/LanguagesRatesPage';
import CVDocumentsPage from '../pages/TranslatorPortal/CVDocumentsPage';
import TranslatorPortalLayout from '../components/translator_portal/TranslatorPortalLayout';
import ExperiencePage from '../pages/TranslatorPortal/ExperiencePage';
import ProfessionalLinksPage from '../pages/TranslatorPortal/ProfessionalLinksPage';
import AdditionalInfoPage from '../pages/TranslatorPortal/AdditionalInfoPage';
import SubmitProfilePage from '../pages/TranslatorPortal/SubmitProfilePage';
import NotificationsPage from '../pages/TranslatorPortal/NotificationsPage';

function TranslatorRoutes() {
  const { isAuthenticated, loading, user } = useAuth();
  const { translatorProfile } = useTranslatorPortal();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="font-body text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="complete-profile" element={<CompleteProfilePage />} />
      
      <Route 
        path="/" 
        element={
          isAuthenticated && (user?.role === 'translator' || user?.role === 'admin') ? 
            <TranslatorPortalLayout /> : 
            <Navigate to="/login" replace />
        }
      >
        <Route index element={<TranslatorHome />} />
        <Route path="profile/personal" element={<PersonalDetailsPage />} />
        <Route path="profile/education" element={<EducationAndExpertisePage />} />
        <Route path="profile/languages" element={<LanguagesRatesPage />} />
        <Route path="profile/experience" element={<ExperiencePage />} />
        <Route path="profile/documents" element={<CVDocumentsPage />} />
        <Route path="profile/links" element={<ProfessionalLinksPage />} />
        <Route path="profile/additional" element={<AdditionalInfoPage />} />
        <Route path="submit-profile" element={<SubmitProfilePage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<div>Translator Profile</div>} />
        <Route path="jobs" element={<div>Available Jobs</div>} />
        <Route path="my-jobs" element={<div>My Jobs</div>} />
        <Route path="settings" element={<div>Settings</div>} />
        <Route path="*" element={<Navigate to="/translator" replace />} />
      </Route>
    </Routes>
  );
}

export default TranslatorRoutes;
