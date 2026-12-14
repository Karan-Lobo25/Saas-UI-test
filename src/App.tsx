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
import { ParticleDirectorProvider } from './particles/ParticleDirector';
import { isTouchDevice, prefersReducedMotion } from './utils/motion';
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

function RouteSkeleton({ dark = false }: { dark?: boolean }) {
  const bg = dark ? 'bg-[var(--ink)]' : 'bg-[var(--paper)]';
  const block = dark ? 'bg-[var(--line-dark)]' : 'bg-[var(--line-light)]';
  return (
    <div
      className={`min-h-[75vh] ${bg} px-[var(--gutter-mobile)] py-[var(--space-96)] sm:px-[var(--gutter-desktop)]`}
      role="status"
      aria-label="Loading page"
    >
      <div className="mx-auto max-w-[var(--container-max)] animate-pulse space-y-[var(--space-24)]">
        <div className={`h-4 w-48 rounded-[var(--radius-sm)] ${block}`} />
        <div className={`h-12 w-2/3 max-w-xl rounded-[var(--radius-btn)] ${block}`} />
        <div className={`h-80 w-full rounded-[var(--radius-card)] ${block}`} />
      </div>
    </div>
  );
}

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

  // Lenis smooth scroll on desktop pointer devices; native momentum preserved on touch & reduced motion
  useEffect(() => {
    if (prefersReducedMotion() || isTouchDevice()) return;

    const lenis = new Lenis({
      lerp: 0.1,
      duration: 1.1,
      wheelMultiplier: 1,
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

  const mainRef = useRef<HTMLElement | null>(null);

  // Recalculate ScrollTrigger & Lenis after fonts, window load, and route switches
  useEffect(() => {
    const refreshLayout = () => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    };

    const raf = requestAnimationFrame(refreshLayout);
    window.addEventListener('load', refreshLayout);
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(refreshLayout).catch(() => {});
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', refreshLayout);
    };
  }, [route]);

  useEffect(() => {
    const main = mainRef.current;
    if (!main || typeof ResizeObserver === 'undefined') return;
    let rafId = 0;
    let lastHeight = main.getBoundingClientRect().height;
    let refreshing = false;
    const ro = new ResizeObserver((entries) => {
      if (refreshing) return;
      const nextHeight = entries[0]?.contentRect.height ?? main.getBoundingClientRect().height;
      if (Math.abs(nextHeight - lastHeight) < 8) return;
      lastHeight = nextHeight;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        refreshing = true;
        lenisRef.current?.resize();
        ScrollTrigger.refresh();
        lastHeight = main.getBoundingClientRect().height;
        requestAnimationFrame(() => {
          refreshing = false;
        });
      });
    });
    ro.observe(main);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const navigate = (nextRoute: PortalRoute, sectionId?: string) => {
    const changingRoute = nextRoute !== route;

    const applyRouteChange = () => {
      if (changingRoute) {
        window.history.pushState({}, '', nextRoute);
        setRoute(nextRoute);
      }
    };

    if (
      changingRoute &&
      !prefersReducedMotion() &&
      'startViewTransition' in document &&
      typeof (document as Document & { startViewTransition?: (cb: () => void) => void })
        .startViewTransition === 'function'
    ) {
      (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(
        applyRouteChange,
      );
    } else {
      applyRouteChange();
    }

    if (sectionId) {
      if (sectionId !== 'stats') {
        window.dispatchEvent(
          new CustomEvent('drp:skip-dive', { detail: { sectionId } }),
        );
      }
      window.setTimeout(() => {
        lenisRef.current?.resize();
        const element = document.getElementById(sectionId);
        if (element) {
          const isPinnedTarget =
            (sectionId === 'architecture' || sectionId === 'e-note') && window.innerWidth >= 1024;
          const scrollOffset = isPinnedTarget ? 0 : -72;
          if (lenisRef.current) {
            lenisRef.current.scrollTo(element, { offset: scrollOffset });
          } else {
            element.scrollIntoView({
              behavior: prefersReducedMotion() ? 'auto' : 'smooth',
              block: 'start',
            });
          }
        }
        ScrollTrigger.refresh();
      }, 90);
    } else if (lenisRef.current) {
      window.dispatchEvent(
        new CustomEvent('drp:skip-dive', { detail: { sectionId: 'hero' } }),
      );
      lenisRef.current.scrollTo(0);
    } else {
      window.dispatchEvent(
        new CustomEvent('drp:skip-dive', { detail: { sectionId: 'hero' } }),
      );
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.dispatchEvent(
      new CustomEvent('drp:skip-dive', { detail: { sectionId: 'hero' } }),
    );
    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  };

  const scrollToY = (targetY: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  };

  const handleScrollLock = (locked: boolean) => {
    if (!lenisRef.current) return;
    if (locked) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  };

  const handleImmediateScrollTo = (targetY: number) => {
    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(targetY, { immediate: true });
    } else {
      window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
    }
    ScrollTrigger.refresh();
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
    <ParticleDirectorProvider>
      <div className="relative min-h-screen overflow-x-clip bg-[var(--paper)] text-[var(--text-on-light)]">
        <CursorChip />

        <Nav
          currentRoute={route}
          onNavigate={navigate}
          onScrollToTop={scrollToTop}
        />

        <main ref={mainRef}>
          {route === '/' ? (
            <>
              <Hero
                onScheduleDemo={() => navigate('/', 'contact')}
                onExploreSuite={() => navigate('/', 'solutions')}
                onDiveDeeper={() => navigate('/', 'stats')}
                onNavigate={(target) => navigate(target)}
                onScrollLock={handleScrollLock}
                onImmediateScrollTo={handleImmediateScrollTo}
              />
              <AsciiDissolve direction="light-to-dark" />
              <StatsBand />
              <ModuleList onSelectProduct={setSelectedProduct} />
              <Pipeline
                onSelectProductById={handleSelectProductById}
                onScrollToY={scrollToY}
              />
              <AsciiDissolve direction="dark-to-light" />
            <ProductPanel
              onSelectProductById={handleSelectProductById}
              onNavigate={(target) => navigate(target)}
            />
            <ENoteSection onOpenFullENote={() => navigate('/e-note')} />
            <AsciiDissolve direction="light-to-dark" />
            <Terminal />
            <AsciiDissolve direction="dark-to-light" />
            <PricingTicket onScheduleEdition={handleRequestDemoForProduct} />
            <Faq />
            <AsciiDissolve direction="light-to-dark" />
            <ContactForm preselectedProduct={preselectedInquiryProduct} />
          </>
        ) : route === '/e-note' ? (
          <>
            <Suspense fallback={<RouteSkeleton />}>
              <ENoteView
                onBackToSoftware={() => navigate('/')}
                onRequestDemo={handleRequestDemoForProduct}
              />
            </Suspense>
            <ContactForm preselectedProduct={preselectedInquiryProduct} />
          </>
        ) : (
          <Suspense fallback={<RouteSkeleton dark />}>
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
    </ParticleDirectorProvider>
  );
}
