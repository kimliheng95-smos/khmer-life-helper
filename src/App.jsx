import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SEO from "./components/SEO";
import { BackToTop, ScrollProgress } from "./components/Motion";
import { useLanguage } from "./context/useLanguage";
import CVBuilder from "./pages/CVBuilder";
import CertificateBuilder from "./pages/CertificateBuilder";
import WeddingBuilder from "./pages/WeddingBuilder";

function AppShell() {
  const location = useLocation();
  const { t } = useLanguage();

  return (
    <>
      <SEO />
      <ScrollProgress />
      <Navbar />

      <div key={location.pathname} className="klh-page-enter">
        <Routes>
          <Route path="/" element={<CVBuilder />} />
          <Route path="/certificate" element={<CertificateBuilder />} />
          <Route path="/wedding" element={<WeddingBuilder />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      <Footer />
      <BackToTop label={t("ui.footer.backToTop")} />
    </>
  );
}

function App() {
  return (
    <BrowserRouter basename="/khmer-life-helper">
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
