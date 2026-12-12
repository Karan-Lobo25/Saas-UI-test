import React from 'react';
import { SoftwareProduct } from '../../data/catalog';

interface RoundaboutDialProps {
  products: SoftwareProduct[];
  selectedId: string;
  onSelect: (product: SoftwareProduct) => void;
  size?: number;
}

export function RoundaboutDial({
  products,
  selectedId,
  onSelect,
  size = 320,
}: RoundaboutDialProps) {
  const selected = products.find((p) => p.id === selectedId) ?? products[0];
  const center = size / 2;
  const radius = size * 0.37;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center rounded-full border border-[var(--line)] bg-[var(--indigo)]"
    >
      <div
        className="pointer-events-none absolute inset-6 rounded-full border border-dashed border-[var(--line)]"
        aria-hidden="true"
      />

      {products.map((product, idx) => {
        const angle = (idx / products.length) * Math.PI * 2 - Math.PI / 2;
        const x = center + Math.cos(angle) * radius;
        const y = center + Math.sin(angle) * radius;
        const isSelected = product.id === selected?.id;

        return (
          <button
            key={product.id}
            type="button"
            onClick={() => onSelect(product)}
            aria-label={`Select ${product.name}`}
            aria-pressed={isSelected}
            style={{
              left: x,
              top: y,
              transform: 'translate(-50%, -50%)',
            }}
            className={`absolute flex h-9 w-9 items-center justify-center rounded-full border font-mono text-[11px] font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] ${
              isSelected
                ? 'border-[var(--pulse)] bg-[var(--pulse)] text-[var(--pulse-ink)]'
                : 'border-[var(--line-strong)] bg-[var(--void)] text-[var(--text-lo)] hover:border-[var(--pulse)] hover:text-[var(--text-hi)]'
            }`}
          >
            {product.index}
          </button>
        );
      })}

      {selected && (
        <div className="max-w-[140px] text-center">
          <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--pulse)]">
            {selected.index} · {selected.category}
          </div>
          <div className="mt-1 text-xs font-semibold leading-snug text-[var(--text-hi)]">
            {selected.name}
          </div>
        </div>
      )}
    </div>
  );
}
