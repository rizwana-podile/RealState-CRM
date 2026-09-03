import React from 'react';

/**
 * Professional Real Estate CRM Logo for EstateFlow
 * Combines modern architectural high-rise towers with an upward dynamic "Flow" ribbon,
 * representing property portfolios, deal pipelines, and enterprise CRM velocity.
 */
export const LogoIcon = ({ className = "w-8 h-8", ...props }) => {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        {/* Main Brand Gradients */}
        <linearGradient id="ef-tower-left" x1="10" y1="18" x2="22" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4f6bf5" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>

        <linearGradient id="ef-tower-center" x1="20" y1="6" x2="34" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="30%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d2d99" />
        </linearGradient>

        <linearGradient id="ef-tower-right" x1="32" y1="14" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        {/* Dynamic Flow Ribbon Gradient */}
        <linearGradient id="ef-flow-gradient" x1="4" y1="36" x2="44" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>

        {/* Ambient Glow */}
        <linearGradient id="ef-glow" x1="24" y1="4" x2="24" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </linearGradient>

        <filter id="ef-shadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.25" />
        </filter>
      </defs>

      {/* Background Soft Glow Ring (Optional depth) */}
      <circle cx="24" cy="24" r="22" fill="url(#ef-glow)" opacity="0.15" />

      {/* Left Tower - Residential / Asset Block */}
      <path
        d="M10 21L19 16V41H10C9.44772 41 9 40.5523 9 40V22C9 21.4477 9.44772 21 10 21Z"
        fill="url(#ef-tower-left)"
      />
      {/* Left Tower Glass Facade Accents */}
      <line x1="12.5" y1="24" x2="12.5" y2="37" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.25" strokeLinecap="round" />
      <line x1="15.5" y1="21.5" x2="15.5" y2="37" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.25" strokeLinecap="round" />

      {/* Center Main Skyscraper - Commercial Hub */}
      <path
        d="M20 11.5L29 6V41H20C19.4477 41 19 40.5523 19 40V12.5C19 11.9477 19.4477 11.5 20 11.5Z"
        fill="url(#ef-tower-center)"
        filter="url(#ef-shadow)"
      />
      {/* Center Tower Penthouse Spire & Facade Lines */}
      <line x1="22.5" y1="16" x2="22.5" y2="37" stroke="#ffffff" strokeWidth="1.4" strokeOpacity="0.35" strokeLinecap="round" />
      <line x1="25.5" y1="13" x2="25.5" y2="37" stroke="#ffffff" strokeWidth="1.4" strokeOpacity="0.35" strokeLinecap="round" />

      {/* Right Tower - Corporate Headquarters */}
      <path
        d="M30 17L38 12.5C38.5523 12.1897 39 12.6374 39 13.25V40C39 40.5523 38.5523 41 38 41H30V17Z"
        fill="url(#ef-tower-right)"
      />
      <line x1="33" y1="20" x2="33" y2="37" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.25" strokeLinecap="round" />
      <line x1="36" y1="17.5" x2="36" y2="37" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.25" strokeLinecap="round" />

      {/* Base Foundation Line */}
      <rect x="7" y="41" width="34" height="2.5" rx="1.25" fill="#3b82f6" fillOpacity="0.8" />

      {/* Dynamic "Flow" Ribbon Arc — Intersecting Real Estate Deal Velocity */}
      <path
        d="M6 35.5C11 36 17 33.5 23 27C29 20.5 35 15.5 43 13.5"
        stroke="url(#ef-flow-gradient)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Flow Arrow Head / Momentum Indicator */}
      <path
        d="M37.5 13L43.5 13L42.5 19"
        stroke="#8b5cf6"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Real Estate Golden Key / Sparkle Dot at apex of flow */}
      <circle cx="43.5" cy="13" r="1.8" fill="#38bdf8" />
    </svg>
  );
};

/**
 * Complete EstateFlow Logo with typography & CRM subtitle
 */
export const Logo = ({
  size = 'md', // 'sm' | 'md' | 'lg'
  showText = true,
  inverted = false,
  className = '',
}) => {
  const sizeMap = {
    sm: { icon: 'w-7 h-7', text: 'text-base', sub: 'text-[9px]' },
    md: { icon: 'w-9 h-9', text: 'text-lg', sub: 'text-[10px]' },
    lg: { icon: 'w-12 h-12', text: 'text-2xl', sub: 'text-xs' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="shrink-0 transition-transform duration-200 hover:scale-105">
        <LogoIcon className={currentSize.icon} />
      </div>
      {showText && (
        <div className="flex flex-col truncate">
          <div className="flex items-center gap-1.5 leading-none">
            <span
              className={`font-black tracking-tight ${
                inverted ? 'text-white' : 'text-slate-900 dark:text-white'
              } ${currentSize.text}`}
            >
              Estate<span className="text-primary-600 dark:text-primary-400">Flow</span>
            </span>
          </div>
          <div className="flex items-center gap-1 mt-1">
            <span
              className={`font-extrabold tracking-wider uppercase ${
                inverted ? 'text-slate-300' : 'text-slate-400 dark:text-slate-500'
              } ${currentSize.sub}`}
            >
              Real Estate CRM
            </span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Logo;