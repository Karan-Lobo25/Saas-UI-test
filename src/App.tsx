import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  PortalRoute,
  SOFTWARE_PRODUCTS,
  SoftwareProduct,
  parsePortalRoute,
} from './data/catalog';
import { ArchitecturePipelineSection } from './components/ArchitecturePipelineSection';
import { ContactSection } from './components/ContactSection';
import { DesignSystemPage } from './components/DesignSystemPage';
import { ENoteSpotlightBanner } from './components/ENoteSpotlightBanner';
import { ENoteView } from './components/ENoteView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { BrandArchitectureStrip } from './components/Logos';
import { ProductModal } from './components/ProductModal';
import { RoundaboutSection } from './components/RoundaboutSection';
import { SoftwareCatalogSection } from './components/SoftwareCatalogSection';
import { CommandPalette } from './components/ds/CommandPalette';
import { CustomCursor } from './components/ds/CustomCursor';
import { LiquidGlassFilters } from './components/ds/LiquidGlass';
import { PulseDivider } from './components/ds/PulseDivider';

export default function App() {
  const [route, setRoute] = useState<PortalRoute>(() =>
    typeof window !== 'undefined' ? parsePortalRoute(window.location.pathname) : '/',
  );
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selectedProduct, setSelectedProduct] = useState<SoftwareProduct | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [irisTransition, setIrisTransition] = useState(false);
  const [preselectedInquiryProduct, setPreselectedInquiryProduct] = useState<string>(
    'DRPulse 360 Full Platform',
  );
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parsePortalRoute(window.location.pathname));
    };
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleGlobalKeys);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleGlobalKeys);
    };
  }, []);

  const navigate = (nextRoute: PortalRoute, sectionId?: string) => {
    const changingRoute = nextRoute !== route;
    if (changingRoute) {
      if (!reduceMotion) {
        setIrisTransition(true);
        window.setTimeout(() => setIrisTransition(false), 420);
      }
      window.history.pushState({}, '', nextRoute);
      setRoute(nextRoute);
    }

    if (sectionId) {
      window.setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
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

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="relative min-h-screen bg-[var(--void)] text-[var(--text-hi)]">
      {/* Root SVG refraction filter defs + desktop subtle lens cursor */}
      <LiquidGlassFilters />
      <CustomCursor />

      {/* Subtle 3% filmic grain overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Roundabout circular iris route wipe */}
      <AnimatePresence>
        {irisTransition && !reduceMotion && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.55, scale: 0.25 }}
            animate={{ opacity: 0, scale: 2.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
          >
            <div className="h-[60vmax] w-[60vmax] rounded-full border-2 border-[var(--pulse)]/60 shadow-[0_0_90px_rgba(46,242,208,0.28)]" />
          </motion.div>
        )}
      </AnimatePresence>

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
            <PulseDivider />
            <RoundaboutSection onSelectProduct={setSelectedProduct} />
            <PulseDivider />
            <SoftwareCatalogSection
              onSelectProduct={setSelectedProduct}
              onOpenCommandPalette={() => setPaletteOpen(true)}
            />
            <PulseDivider />
            <ArchitecturePipelineSection onSelectProductById={handleSelectProductById} />
            <ENoteSpotlightBanner onOpenENote={() => navigate('/e-note')} />
          </>
        ) : route === '/e-note' ? (
          <ENoteView
            onBackToSoftware={() => navigate('/')}
            onRequestDemo={handleRequestDemoForProduct}
          />
        ) : (
          <DesignSystemPage
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigate={(target) => navigate(target)}
            onOpenCommandPalette={() => setPaletteOpen(true)}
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

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
        onSelectProduct={setSelectedProduct}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}
