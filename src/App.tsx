import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  PortalRoute,
  SOFTWARE_PRODUCTS,
  SoftwareProduct,
  parsePortalRoute,
} from './data/catalog';
import { ProductModal } from './components/ProductModal';
import { CommandPalette } from './components/ds/CommandPalette';
import { AsciiDissolve } from './components/editorial/AsciiDissolve';
import { ContactForm } from './components/editorial/ContactForm';
import { CursorChip } from './components/editorial/CursorChip';
import { ENoteSection } from './components/editorial/ENoteSection';
import { Faq } from './components/editorial/Faq';
import { Footer } from './components/editorial/Footer';
import { Hero } from './components/editorial/Hero';
import { ModuleList } from './components/editorial/ModuleList';
import { Nav } from './components/editorial/Nav';
import { Pipeline } from './components/editorial/Pipeline';
import { PricingTicket } from './components/editorial/PricingTicket';
import { ProductPanel } from './components/editorial/ProductPanel';
import { Quotes } from './components/editorial/Quotes';
import { StatsBand } from './components/editorial/StatsBand';
import { Terminal } from './components/editorial/Terminal';

gsap.registerPlugin(ScrollTrigger);

const ENoteView = lazy(() =>
  import('./components/ENoteView').then((mod) => ({ default: mod.ENoteView })),
);
const DesignSystemPage = lazy(() =>
  import('./components/DesignSystemPage').then((mod) => ({
    default: mod.DesignSystemPage,
  })),
);

export default function App() {
  const [route, setRoute] = useState<PortalRoute>(() =>
    typeof window !== 'undefined' ? parsePortalRoute(window.location.pathname) : '/',
  );
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selectedProduct, setSelectedProduct] = useState<SoftwareProduct | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [preselectedInquiryProduct, setPreselectedInquiryProduct] = useState<string>(
    'DRPulse 360 Full Platform',
  );
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Lenis smooth scroll synced cleanly with GSAP ScrollTrigger
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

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
      window.history.pushState({}, '', nextRoute);
      setRoute(nextRoute);
    }

    if (sectionId) {
      window.setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(element, { offset: -24 });
          } else {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
        ScrollTrigger.refresh();
      }, 80);
    } else if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRequestDemoForProduct = (productName: string) => {
    setPreselectedInquiryProduct(productName);
    navigate(route, 'contact');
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
    <div className="relative min-h-screen bg-[#EFECE6] text-[#141414]">
      <CursorChip />

      <Nav
        currentRoute={route}
        onNavigate={navigate}
        onOpenQuickIndex={() => setPaletteOpen(true)}
      />

      <main>
        {route === '/' ? (
          <>
            <Hero
              onScheduleDemo={() => navigate('/', 'contact')}
              onExploreSuite={() => navigate('/', 'solutions')}
              onDiveDeeper={() => navigate('/', 'stats')}
              onNavigate={(target) => navigate(target)}
            />
            <AsciiDissolve direction="light-to-dark" />
            <StatsBand />
            <AsciiDissolve direction="dark-to-light" />
            <ModuleList onSelectProduct={setSelectedProduct} />
            <Pipeline onSelectProductById={handleSelectProductById} />
            <ProductPanel
              onSelectProductById={handleSelectProductById}
              onNavigate={(target) => navigate(target)}
            />
            <ENoteSection onOpenFullENote={() => navigate('/e-note')} />
            <AsciiDissolve direction="light-to-dark" />
            <Terminal />
            <Quotes />
            <PricingTicket onScheduleEdition={handleRequestDemoForProduct} />
            <Faq />
            <ContactForm preselectedProduct={preselectedInquiryProduct} />
          </>
        ) : route === '/e-note' ? (
          <>
            <Suspense
              fallback={
                <div className="min-h-[75vh] bg-[#EFECE6] px-6 py-32">
                  <div className="mx-auto max-w-[1440px] animate-pulse space-y-4">
                    <div className="h-5 w-48 rounded-[2px] bg-[#141414]/10" />
                    <div className="h-12 w-2/3 rounded-[2px] bg-[#141414]/10" />
                    <div className="h-[360px] w-full rounded-[2px] bg-[#141414]/8" />
                  </div>
                </div>
              }
            >
              <ENoteView
                onBackToSoftware={() => navigate('/')}
                onRequestDemo={handleRequestDemoForProduct}
              />
            </Suspense>
            <ContactForm preselectedProduct={preselectedInquiryProduct} />
          </>
        ) : (
          <Suspense
            fallback={
              <div className="min-h-[75vh] bg-[#141414] px-6 py-32">
                <div className="mx-auto max-w-[1440px] animate-pulse space-y-4">
                  <div className="h-5 w-48 rounded-[2px] bg-[#EFECE6]/10" />
                  <div className="h-12 w-2/3 rounded-[2px] bg-[#EFECE6]/10" />
                  <div className="h-[360px] w-full rounded-[2px] bg-[#EFECE6]/6" />
                </div>
              </div>
            }
          >
            <DesignSystemPage
              theme={theme}
              onToggleTheme={toggleTheme}
              onNavigate={(target) => navigate(target)}
              onOpenCommandPalette={() => setPaletteOpen(true)}
            />
          </Suspense>
        )}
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
