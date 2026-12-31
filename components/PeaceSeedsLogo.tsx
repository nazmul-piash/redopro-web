import React from 'react';

interface PeaceSeedsLogoProps {
  className?: string;
  iconClassName?: string;
}

/**
 * Minimal Peace Seeds emblem: a small seed with a curved stem and two growing leaves.
 */
export const PeaceSeedsLogo: React.FC<PeaceSeedsLogoProps> = ({
  className = 'w-8 h-8 rounded-lg',
  iconClassName = 'w-5 h-5',
}) => (
  <div
    className={`bg-emerald-600 text-white flex items-center justify-center shrink-0 ${className}`}
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={iconClassName}
    >
      {/* Small seed base */}
      <ellipse cx="12" cy="19.5" rx="3" ry="1.6" fill="currentColor" stroke="none" opacity="0.85" />
      {/* Slender growing stem */}
      <path d="M12 18.5C12 14.5 12 11 12 8.5" />
      {/* Left leaf */}
      <path d="M12 12.5C9.2 12.5 6.8 10.6 6.5 7.5C9.5 7.3 11.7 9.1 12 12.5Z" fill="currentColor" fillOpacity="0.22" />
      {/* Right leaf (growing higher) */}
      <path d="M12 9.5C14.8 9.2 17.4 7.4 17.8 4.2C14.7 4 12.4 5.9 12 9.5Z" fill="currentColor" fillOpacity="0.92" />
    </svg>
  </div>
);
