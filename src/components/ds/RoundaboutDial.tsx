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
      className="relative flex items-center justify-center rounded-full border border-[var(--line-dark)] bg-[var(--ink-2)]"
    >
      <div
        className="pointer-events-none absolute inset-6 rounded-full border border-dashed border-[var(--line-dark)]"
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
            className={`type-mono absolute flex h-10 w-10 items-center justify-center rounded-[var(--radius-btn)] border font-medium transition-colors duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
              isSelected
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--ink)]'
                : 'border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--text-on-dark)]'
            }`}
          >
            {product.index}
          </button>
        );
      })}

      {selected && (
        <div className="max-w-[152px] text-center">
          <div className="type-mono text-[var(--accent)]">
            {selected.index} · {selected.category}
          </div>
          <div className="type-small mt-[var(--space-4)] font-semibold leading-snug text-[var(--text-on-dark)]">
            {selected.name}
          </div>
        </div>
      )}
    </div>
  );
}
