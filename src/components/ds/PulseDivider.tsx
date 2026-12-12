import React from 'react';

export function PulseDivider() {
  return (
    <div aria-hidden="true" className="relative flex items-center py-2">
      <div className="h-px w-full bg-[#EFECE6]/14" />
      <span className="absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#2EF2C0]" />
    </div>
  );
}
