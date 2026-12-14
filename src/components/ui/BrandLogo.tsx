import React from "react";

export function BrandLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 rounded-lg"
    >
      <defs>
        <linearGradient id="footscoreGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#0F4C5C" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#footscoreGrad)" />
      <circle cx="32" cy="32" r="19" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="9 5" />
      <polygon points="32,23 39,28 36,37 28,37 25,28" fill="#FFFFFF" />
      <path
        d="M32 16V23M45 25L39 28M41 44L36 37M23 44L28 37M19 25L25 28"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
