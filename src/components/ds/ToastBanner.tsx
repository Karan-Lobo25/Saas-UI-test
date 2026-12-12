import React from 'react';

interface ToastBannerProps {
  tone: 'signal' | 'ember';
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function ToastBanner({ tone, title, description, action }: ToastBannerProps) {
  const isEmber = tone === 'ember';
  return (
    <div
      className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
        isEmber
          ? 'border-[#FF8A3D]/45 bg-[#1A1A1A]'
          : 'border-[#2EF2C0]/45 bg-[#1A1A1A]'
      }`}
    >
      <div className="min-w-0">
        <div
          className={`font-mono text-xs font-semibold uppercase tracking-[0.06em] ${
            isEmber ? 'text-[#FF8A3D]' : 'text-[#2EF2C0]'
          }`}
        >
          {title}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#EFECE6]/75">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
