import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Moon,
  Palette,
  Radio,
  Search,
  Send,
  Sun,
  Tablet,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PortalRoute, SOFTWARE_PRODUCTS, SoftwareProduct } from '../../data/catalog';
import { trapModalKeyDown } from './focusTrap';

export interface CommandItem {
  id: string;
  group: 'Software Solutions' | 'Workspace & Hardware' | 'System';
  title: string;
  subtitle: string;
  keywords: string;
  shortcut?: string;
}

export function buildCommandItems(theme: 'dark' | 'light'): CommandItem[] {
  const productItems: CommandItem[] = SOFTWARE_PRODUCTS.map((product) => ({
    id: `product:${product.id}`,
    group: 'Software Solutions',
    title: `${product.index} · ${product.name}`,
    subtitle: `${product.category} · ${product.metrics[0]?.value ?? ''} ${product.metrics[0]?.label ?? ''}`,
    keywords: `${product.name} ${product.category} ${product.tagline} ${product.techStack.join(' ')}`,
    shortcut: 'OPEN',
  }));

  const routeItems: CommandItem[] = [
    {
      id: 'route:/',
      group: 'Workspace & Hardware',
      title: 'DRPulse 360 Overview',
      subtitle: 'Software Solutions, 5-Stage Pipeline & Technical Specifications',
      keywords: 'home solutions broadcast srt music subtitles hero',
      shortcut: '/',
    },
    {
      id: 'route:/e-note',
      group: 'Workspace & Hardware',
      title: 'd-Kagaz E-Note & Kloud Note',
      subtitle: '10.3" Mobius plastic E Ink tablet, Wacom stylus & Mask privacy studio',
      keywords: 'e-note dkagaz kagaz kloud note tablet wacom eink',
      shortcut: '/e-note',
    },
    {
      id: 'route:/design-system',
      group: 'Workspace & Hardware',
      title: 'DRPulse 360 Design Specification',
      subtitle: 'Paper & Obsidian monochrome surfaces, Inter Tight + JetBrains Mono, #2EF2C0',
      keywords: 'design system tokens components light dark specification',
      shortcut: '/design-system',
    },
    {
      id: 'action:contact',
      group: 'Workspace & Hardware',
      title: 'Schedule Technical Briefing',
      subtitle: 'Request multi-tenant demo credentials or EBox edge deployment',
      keywords: 'demo contact schedule briefing sales',
      shortcut: '#contact',
    },
  ];

  const systemItems: CommandItem[] = [
    {
      id: 'system:toggle-theme',
      group: 'System',
      title: theme === 'dark' ? 'Switch Spec Preview to Paper Light' : 'Switch Spec Preview to Obsidian Dark',
      subtitle:
        theme === 'dark'
          ? 'Preview #EFECE6 warm off-white instrument surface'
          : 'Return to #141414 near-black obsidian instrument surface',
      keywords: 'theme light dark contrast mode',
      shortcut: theme === 'dark' ? 'PAPER' : 'OBSIDIAN',
    },
  ];

  return [...routeItems, ...productItems, ...systemItems];
}

export function filterCommandItems(items: CommandItem[], query: string): CommandItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => {
    const text = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
    return text.includes(q);
  });
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: PortalRoute, sectionId?: string) => void;
  onSelectProduct: (product: SoftwareProduct) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

/**
 * Global Ctrl/Cmd + K Command Palette in sharp monochrome #141414 instrument styling.
 */
export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onSelectProduct,
  theme,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();

  const items = useMemo(() => buildCommandItems(theme), [theme]);
  const filtered = useMemo(() => filterCommandItems(items, query), [items, query]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setActiveIndex(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      trapModalKeyDown(e, panelRef.current);
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onGlobalKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeItem = (item: CommandItem) => {
    if (item.id.startsWith('product:')) {
      const id = item.id.replace('product:', '');
      const prod = SOFTWARE_PRODUCTS.find((p) => p.id === id);
      if (prod) {
        onClose();
        onSelectProduct(prod);
      }
      return;
    }

    if (item.id === 'route:/') {
      onClose();
      onNavigate('/');
      return;
    }
    if (item.id === 'route:/e-note') {
      onClose();
      onNavigate('/e-note');
      return;
    }
    if (item.id === 'route:/design-system') {
      onClose();
      onNavigate('/design-system');
      return;
    }
    if (item.id === 'action:contact') {
      onClose();
      onNavigate('/', 'contact');
      return;
    }
    if (item.id === 'system:toggle-theme') {
      onToggleTheme();
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length,
      );
      return;
    }
    if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      executeItem(filtered[activeIndex]);
    }
  };

  const getIcon = (item: CommandItem) => {
    if (item.id === 'route:/e-note') return Tablet;
    if (item.id === 'route:/design-system') return Palette;
    if (item.id === 'action:contact') return Send;
    if (item.id === 'system:toggle-theme') return theme === 'dark' ? Sun : Moon;
    if (item.id === 'route:/') return Compass;
    return Radio;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="DRPulse 360 Command Palette"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] } }}
          exit={
            reduceMotion
              ? undefined
              : { opacity: 0, transition: { duration: 0.13, ease: [0.55, 0, 1, 0.45] } }
          }
          onClick={onClose}
          className="fixed inset-0 z-[var(--z-overlay)] flex items-start justify-center bg-[var(--ink-scrim)] px-[var(--space-16)] pt-[12vh]"
        >
          <motion.div
            ref={panelRef}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: -6 }}
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0, transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] } }
            }
            exit={
              reduceMotion
                ? undefined
                : {
                    opacity: 0,
                    scale: 0.98,
                    y: -6,
                    transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-2xl"
          >
            <div className="rounded-[var(--radius-card)] border border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark)]">
              {/* Search bar */}
              <div className="flex items-center gap-[var(--space-12)] border-b border-[var(--line-dark)] px-[var(--space-16)] py-[var(--space-12)]">
                <Search className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Jump to module, d-Kagaz, Design System, or action..."
                  aria-label="Search commands and products"
                  className="type-small h-10 w-full bg-transparent text-[var(--text-on-dark)] placeholder:text-[var(--text-on-dark-muted)] focus:outline-none"
                />
                <kbd className="type-mono rounded-[var(--radius-sm)] border border-[var(--line-dark-strong)] px-[var(--space-8)] py-[var(--space-4)] text-[var(--text-on-dark-muted)]">
                  ESC
                </kbd>
              </div>

              {/* Results list */}
              <div className="max-h-[55vh] overflow-y-auto p-[var(--space-8)]">
                {filtered.length === 0 ? (
                  <div className="type-mono px-[var(--space-16)] py-[var(--space-48)] text-center text-[var(--text-on-dark-muted)]">
                    No matching modules or actions for &ldquo;{query}&rdquo;.
                  </div>
                ) : (
                  <ul role="listbox" className="space-y-[var(--space-4)]">
                    {filtered.map((item, idx) => {
                      const active = idx === activeIndex;
                      const Icon = getIcon(item);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={active}
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => executeItem(item)}
                            className={`flex min-h-11 w-full items-center justify-between gap-[var(--space-16)] rounded-[var(--radius-btn)] border px-[var(--space-16)] py-[var(--space-12)] text-left transition-colors duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--ink-2)] text-[var(--text-on-dark)]'
                                : 'border-transparent text-[var(--text-on-dark)] hover:bg-[var(--dark-hover)]'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-[var(--space-12)]">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border ${
                                  active
                                    ? 'border-[var(--accent)] text-[var(--accent)]'
                                    : 'border-[var(--line-dark)] text-[var(--text-on-dark-muted)]'
                                }`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <div className="type-small truncate font-medium">{item.title}</div>
                                <div className="type-mono truncate text-[var(--text-on-dark-muted)]">
                                  {item.subtitle}
                                </div>
                              </div>
                            </div>

                            <span className="type-mono inline-flex shrink-0 items-center gap-[var(--space-4)] text-[var(--text-on-dark-muted)]">
                              <span>{item.shortcut}</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Footer keyboard hints */}
              <div className="type-mono flex flex-wrap items-center justify-between gap-[var(--space-8)] border-t border-[var(--line-dark)] px-[var(--space-16)] py-[var(--space-12)] text-[var(--text-on-dark-muted)]">
                <div className="flex items-center gap-[var(--space-16)]">
                  <span>↑↓ NAVIGATE</span>
                  <span>↵ EXECUTE</span>
                  <span>CTRL/⌘K TOGGLE</span>
                </div>
                <span className="text-[var(--accent)]">DRPULSE 360 INDEX</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
