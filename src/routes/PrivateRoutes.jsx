import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { QuotationProvider } from '../context/QuotationContext';
import { InvoiceProvider } from '../context/InvoiceContext';
import { ArticleProvider } from '../context/ArticleContext';
import { AnnouncementProvider } from '../context/AnnouncementContext';
import { PurchaseOrderProvider } from '../context/PurchaseOrderContext';
import { UserProvider } from '../context/UserContext';
import { JobsProvider } from '../context/JobsContext';
import { MilestoneProvider } from '../context/MilestoneContext';
import { ContactMessageProvider } from '../context/ContactMessageContext';
import DashboardHome from '../pages/admin/DashboardHome';
import QuotationsPage from '../pages/admin/QuotationsPage';
import InvoicesPage from '../pages/admin/InvoicesPage';
import ArticlesPage from '../pages/admin/ArticlesPage';
import TranslatorsPage from '../pages/admin/TranslatorsPage';
import TranslatorDetailsPage from '../pages/admin/TranslatorDetailsPage';
import AnnouncementsPage from '../pages/admin/AnnouncementsPage';
import PurchaseOrdersPage from '../pages/admin/PurchaseOrdersPage';
import UsersPage from '../pages/admin/UsersPage';
import ProfilePage from '../pages/admin/ProfilePage';
import JobsManagementPage from '../pages/admin/JobsManagementPage';
import MilestonesManagementPage from '../pages/admin/MilestonesManagementPage';
import InboxPage from '../pages/admin/InboxPage';
import AdminNotificationsPage from '../pages/admin/AdminNotificationsPage';
import DashboardLayout from '../components/admin/DashboardLayout';
import { ReceiptProvider } from '../context/ReceiptContext';
import ReceiptsPage from '../pages/admin/ReceiptsPage';
import JobApplicationsPage from '../pages/admin/JobApplicationsPage';
import JobApplicationDetailPage from '../pages/admin/JobApplicationDetailPage';

function PrivateRoutes() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="font-body text-slate-500">Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<DashboardHome />} />
        <Route path="quotations" element={
          <QuotationProvider><QuotationsPage /></QuotationProvider>
        } />
        <Route path="invoices" element={
          <InvoiceProvider><InvoicesPage /></InvoiceProvider>
        } />
        <Route path="receipts" element={
          <ReceiptProvider><ReceiptsPage /></ReceiptProvider>
        } />
        <Route path="orders" element={
          <PurchaseOrderProvider><PurchaseOrdersPage /></PurchaseOrderProvider>
        } />
        <Route path="articles" element={
          <ArticleProvider><ArticlesPage /></ArticleProvider>
        } />
        <Route path="announcements" element={
          <AnnouncementProvider><AnnouncementsPage /></AnnouncementProvider>
        } />
        <Route path="milestones" element={
          <MilestoneProvider><MilestonesManagementPage /></MilestoneProvider>
        } />
        <Route path="inbox" element={
          <ContactMessageProvider><InboxPage /></ContactMessageProvider>
        } />
        <Route path="notifications" element={
          <AdminNotificationsPage />
        } />
        <Route path="users" element={
          <UserProvider><UsersPage /></UserProvider>
        } />
        <Route path="translators" element={
          <UserProvider><TranslatorsPage /></UserProvider>
        } />
        <Route path="translators/:id" element={
          <UserProvider><TranslatorDetailsPage /></UserProvider>
        } />
        <Route path="jobs" element={
          <JobsProvider><JobsManagementPage /></JobsProvider>
        } />
        <Route path="jobs/applications" element={
          <JobsProvider><JobApplicationsPage /></JobsProvider>
        } />
        <Route path="jobs/applications/:id" element={
          <JobsProvider><JobApplicationDetailPage /></JobsProvider>
        } />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<div>Settings Page</div>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DashboardLayout>
  );
}

export default PrivateRoutes;
