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
import { LiquidGlass } from './LiquidGlass';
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
    shortcut: 'Inspect',
  }));

  const routeItems: CommandItem[] = [
    {
      id: 'route:/',
      group: 'Workspace & Hardware',
      title: 'DRPulse 360 Control Room',
      subtitle: 'Software Solutions, Roundabout Dial, and Unified Architecture',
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
      title: 'Signal in the Dark · Design System',
      subtitle: 'Tokens, Liquid Glass depths, 360 Dial, and interactive component states',
      keywords: 'design system tokens liquid glass components light dark',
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
      title: theme === 'dark' ? 'Switch to Signal Light Theme' : 'Switch to Signal Dark Theme',
      subtitle:
        theme === 'dark'
          ? 'Preview daylight #F5F7FC surface contrast'
          : 'Return to Void #04060D night-time broadcast control room',
      keywords: 'theme light dark contrast mode',
      shortcut: theme === 'dark' ? 'Light' : 'Dark',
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
 * Global Ctrl/Cmd + K Command Palette rendered in elevation depth-3 Liquid Glass.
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
          animate={{ opacity: 1, transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] } }}
          exit={
            reduceMotion
              ? undefined
              : { opacity: 0, transition: { duration: 0.13, ease: [0.55, 0, 1, 0.45] } }
          }
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-md"
        >
          <motion.div
            ref={panelRef}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: -6 }}
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0, transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] } }
            }
            exit={
              reduceMotion
                ? undefined
                : {
                    opacity: 0,
                    scale: 0.96,
                    y: -6,
                    transition: { duration: 0.135, ease: [0.55, 0, 1, 0.45] },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-2xl"
          >
            <LiquidGlass depth={3} spectrumBorder className="rounded-2xl shadow-2xl">
              {/* Search bar */}
              <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3.5">
                <Search className="h-4 w-4 shrink-0 text-[var(--pulse)]" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Jump to module, d-Kagaz, Design System, or action..."
                  aria-label="Search commands and products"
                  className="w-full bg-transparent text-sm text-[var(--text-hi)] placeholder:text-[var(--text-lo)] focus:outline-none"
                />
                <kbd className="rounded border border-[var(--line-strong)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-lo)]">
                  ESC
                </kbd>
              </div>

              {/* Results list */}
              <div className="max-h-[55vh] overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <div className="px-4 py-10 text-center text-sm text-[var(--text-lo)]">
                    No matching modules or actions for &ldquo;{query}&rdquo;.
                  </div>
                ) : (
                  <ul role="listbox" className="space-y-1">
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
                            className={`flex w-full items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                              active
                                ? 'bg-[var(--pulse)]/14 text-[var(--text-hi)]'
                                : 'text-[var(--text-hi)] hover:bg-[var(--glass-tint)]'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                  active
                                    ? 'border-[var(--pulse)]/60 text-[var(--pulse)]'
                                    : 'border-[var(--line)] text-[var(--text-lo)]'
                                }`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-sm font-medium">{item.title}</div>
                                <div className="truncate text-xs text-[var(--text-lo)]">
                                  {item.subtitle}
                                </div>
                              </div>
                            </div>

                            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[var(--text-lo)]">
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
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] px-4 py-2.5 font-mono text-[11px] text-[var(--text-lo)]">
                <div className="flex items-center gap-4">
                  <span>↑↓ Navigate</span>
                  <span>↵ Execute</span>
                  <span>Ctrl/⌘K Toggle</span>
                </div>
                <span className="text-[var(--pulse)]">DRPulse 360 Signal Index</span>
              </div>
            </LiquidGlass>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
