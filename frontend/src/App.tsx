import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ConsultationPage } from './pages/ConsultationPage';
import { DashboardPage } from './pages/DashboardPage';
import { IndianLawsPage } from './pages/IndianLawsPage';
import { KnowYourRightsPage } from './pages/KnowYourRightsPage';
import { LawDetailPage } from './pages/LawDetailPage';
import { SectionDetailPage } from './pages/SectionDetailPage';
import { checkBackendHealth } from './services/api';

export function App() {
  // Wake the hosted backend immediately when a user first enters the site
  useEffect(() => {
    void checkBackendHealth();
  }, []);

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/consultation" element={<ConsultationPage />} />
          <Route path="/know-your-rights" element={<KnowYourRightsPage />} />
          <Route path="/indian-laws" element={<IndianLawsPage />} />
          <Route path="/indian-laws/:lawId" element={<LawDetailPage />} />
          <Route path="/indian-laws/:lawId/sections/:sectionId" element={<SectionDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
