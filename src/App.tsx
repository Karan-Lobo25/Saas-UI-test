import React, { useEffect, useState } from 'react';
import {
  PortalRoute,
  SOFTWARE_PRODUCTS,
  SoftwareProduct,
  parsePortalRoute,
} from './data/catalog';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { BrandArchitectureStrip } from './components/Logos';
import { ArchitecturePipelineSection } from './components/ArchitecturePipelineSection';
import { SoftwareCatalogSection } from './components/SoftwareCatalogSection';
import { ENoteSpotlightBanner } from './components/ENoteSpotlightBanner';
import { ProductModal } from './components/ProductModal';
import { ENoteView } from './components/ENoteView';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

export default function App() {
  const [route, setRoute] = useState<PortalRoute>(() =>
    typeof window !== 'undefined' ? parsePortalRoute(window.location.pathname) : '/',
  );
  const [selectedProduct, setSelectedProduct] = useState<SoftwareProduct | null>(null);
  const [preselectedInquiryProduct, setPreselectedInquiryProduct] = useState<string>(
    'DRPulse 360 Full Platform',
  );

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parsePortalRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (nextRoute: PortalRoute, sectionId?: string) => {
    if (nextRoute !== route) {
      window.history.pushState({}, '', nextRoute);
      setRoute(nextRoute);
    }

    if (sectionId) {
      window.setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRequestDemoForProduct = (productName: string) => {
    setPreselectedInquiryProduct(productName);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectProductById = (productId: string) => {
    const found = SOFTWARE_PRODUCTS.find((p) => p.id === productId);
    if (found) {
      setSelectedProduct(found);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090D] text-[#F4F6FA]">
      <Header currentRoute={route} onNavigate={navigate} />

      <main>
        {route === '/' ? (
          <>
            <HeroSection
              onExploreSolutions={() => navigate('/', 'solutions')}
              onNavigate={(target) => navigate(target)}
              onSelectProductById={handleSelectProductById}
            />
            <BrandArchitectureStrip />
            <ArchitecturePipelineSection onSelectProductById={handleSelectProductById} />
            <SoftwareCatalogSection onSelectProduct={setSelectedProduct} />
            <ENoteSpotlightBanner onOpenENote={() => navigate('/e-note')} />
          </>
        ) : (
          <ENoteView
            onBackToSoftware={() => navigate('/')}
            onRequestDemo={handleRequestDemoForProduct}
          />
        )}

        <ContactSection preselectedProduct={preselectedInquiryProduct} />
      </main>

      <Footer onNavigate={navigate} />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onRequestDemo={handleRequestDemoForProduct}
      />
    </div>
  );
}
