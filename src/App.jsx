import { Suspense, lazy } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import NameModal from './components/NameModal.jsx';
import Toast from './components/Toast.jsx';

// Route-level code splitting for faster initial load
const Browse = lazy(() => import('./pages/Browse.jsx'));
const Report = lazy(() => import('./pages/Report.jsx'));
const ReportResult = lazy(() => import('./pages/ReportResult.jsx'));
const MyReports = lazy(() => import('./pages/MyReports.jsx'));
const ItemDetail = lazy(() => import('./pages/ItemDetail.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function RouteLoader() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>Loading page...</span>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <div className="app-shell">
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <Navbar />
          <main id="main-content" className="main-content" tabIndex={-1}>
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route path="/" element={<Browse />} />
                <Route path="/report" element={<Report />} />
                <Route path="/report-result/:id" element={<ReportResult />} />
                <Route path="/my-reports" element={<MyReports />} />
                <Route path="/item/:id" element={<ItemDetail />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <NameModal />
          <Toast />
        </div>
      </HashRouter>
    </AppProvider>
  );
}
