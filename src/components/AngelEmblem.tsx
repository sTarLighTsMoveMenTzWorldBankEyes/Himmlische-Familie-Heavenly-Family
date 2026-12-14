interface AngelEmblemProps {
  className?: string;
}

/**
 * Refined fine-line celestial Angel emblem echoing the 3D Heavenly Angel's silhouette,
 * halo, outstretched wings, and cradled Earth Zero-Points sphere.
 */
export function AngelEmblem({ className = 'h-6 w-6' }: AngelEmblemProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Golden Halo */}
      <ellipse cx="24" cy="9.5" rx="6.8" ry="2.2" />
      {/* Head */}
      <circle cx="24" cy="16.2" r="3.4" />
      {/* Sweeping Left Wing */}
      <path d="M19.5 22.5 C11.5 16.2, 5.2 19.8, 7.6 27.6 C9.4 33.4, 14.6 33.8, 19.2 29.4" />
      <path d="M18.6 25.2 C13.2 22.4, 9.8 25.6, 11.4 29.4" strokeOpacity="0.65" />
      {/* Sweeping Right Wing */}
      <path d="M28.5 22.5 C36.5 16.2, 42.8 19.8, 40.4 27.6 C38.6 33.4, 33.4 33.8, 28.8 29.4" />
      <path d="M29.4 25.2 C34.8 22.4, 38.2 25.6, 36.6 29.4" strokeOpacity="0.65" />
      {/* Flowing Robe Silhouette */}
      <path d="M20.4 21.8 L16.2 41.2 Q24 43.2 31.8 41.2 L27.6 21.8" />
      {/* Cradled Earth Zero-Points Light Sphere */}
      <circle cx="24" cy="27.4" r="2.6" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}
