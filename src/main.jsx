import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { GoogleAuthProvider } from './components/common/GoogleAuthProvider'
import { UserProvider } from './context/UserContext'
import { QuotationProvider } from './context/QuotationContext'
import { InvoiceProvider } from './context/InvoiceContext'
import { ReceiptProvider } from './context/ReceiptContext'
import { JobsProvider } from './context/JobsContext'
import { ArticleProvider } from './context/ArticleContext'
import { AnnouncementProvider } from './context/AnnouncementContext'
import { PurchaseOrderProvider } from './context/PurchaseOrderContext'
import { DashboardProvider } from './context/DashboardContext'
import { TranslatorPortalProvider } from './context/TranslatorPortalContext'
import { NotificationProvider } from './context/NotificationContext'
import { MilestoneProvider } from './context/MilestoneContext'
import { ContactMessageProvider } from './context/ContactMessageContext'
import { HelmetProvider } from 'react-helmet-async';

<HelmetProvider>
  <App />
</HelmetProvider>
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <GoogleAuthProvider>
        <AuthProvider>
          <UserProvider>
            <QuotationProvider>
              <InvoiceProvider>
                <ReceiptProvider>
                  <JobsProvider>
                    <ArticleProvider>
                      <AnnouncementProvider>
                        <PurchaseOrderProvider>
                          <DashboardProvider>
                            <TranslatorPortalProvider>
                              <NotificationProvider>
                                <MilestoneProvider>
                                  <ContactMessageProvider>
                                    <App />
                                  </ContactMessageProvider>
                                </MilestoneProvider>
                              </NotificationProvider>
                            </TranslatorPortalProvider>
                          </DashboardProvider>
                        </PurchaseOrderProvider>
                      </AnnouncementProvider>
                    </ArticleProvider>
                  </JobsProvider>
                </ReceiptProvider>
              </InvoiceProvider>
            </QuotationProvider>
          </UserProvider>
        </AuthProvider>
      </GoogleAuthProvider>
    </BrowserRouter>
  </StrictMode>,
)