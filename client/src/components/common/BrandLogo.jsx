import React from 'react';

export default function BrandLogo({ dark = true, showTagline = false, size = 'md' }) {
  const iconDims = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconDims} rounded-xl bg-navy-950 border border-white/15 flex items-center justify-center shadow-glow relative overflow-hidden shrink-0`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="w-7 h-7" aria-hidden="true">
          <defs>
            <linearGradient id="idcBrandGrad" x1="8" y1="10" x2="56" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#397BFF" />
              <stop offset="100%" stopColor="#7955FF" />
            </linearGradient>
          </defs>
          <path
            d="M32 13L53 23.5L32 34L11 23.5L32 13Z"
            stroke="url(#idcBrandGrad)"
            strokeWidth="3.2"
            strokeLinejoin="round"
            fill="rgba(57,123,255,0.18)"
          />
          <path
            d="M19 29.5V41.5C19 45.2 24.8 49 32 49C39.2 49 45 45.2 45 41.5V29.5"
            stroke="#F8FAFC"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="32" cy="23.5" r="3.2" fill="#397BFF" />
          <circle cx="53" cy="23.5" r="2.6" fill="#7955FF" />
          <path d="M53 26V38" stroke="#7955FF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="53" cy="40.5" r="2.6" fill="#397BFF" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${titleSize} font-extrabold tracking-tight ${dark ? 'text-white' : 'text-navy-900'}`}>
          iDigi<span className="gradient-text">Campus</span>
        </span>
        {showTagline && (
          <span className={`text-[10px] font-medium tracking-wider uppercase mt-1 ${dark ? 'text-slate-400' : 'text-brand-muted'}`}>
            Transforming Campuses
          </span>
        )}
      </div>
    </div>
  );
}
