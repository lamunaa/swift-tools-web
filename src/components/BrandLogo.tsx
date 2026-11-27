import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-7 h-7' }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="1" y="1" width="30" height="30" rx="8" fill="#0F172A" />
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="7.5"
        stroke="#334155"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <path d="M8.5 14.75L15.5 7.75H23.5L16.5 14.75H8.5Z" fill="#2563EB" />
      <path d="M23.5 17.25L16.5 24.25H8.5L15.5 17.25H23.5Z" fill="#FFFFFF" />
    </svg>
  );
};
