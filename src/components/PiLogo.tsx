interface PiLogoProps {
  size?: number;
  variant?: 'gold' | 'purple';
  className?: string;
}

/**
 * Geometric Pi Network-style ring emblem: thick outer ring with open inner
 * center, bold arched bridge with left hook, two parallel straight legs, and
 * two symmetrical circular dots aligned directly above each leg.
 */
export function PiLogo({
  size = 32,
  variant = 'gold',
  className = '',
}: PiLogoProps) {
  const isGold = variant === 'gold';
  const strokeColor = isGold ? '#FBB44A' : '#4B2D7A';
  const coreBg = isGold ? '#4B2D7A' : '#F4A623';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Thick outer ring matching the Pi Network coin mark */}
      <circle
        cx="50"
        cy="50"
        r="41.5"
        fill={coreBg}
        stroke={strokeColor}
        strokeWidth="8.5"
      />

      {/* Two symmetrical circular dots aligned above the legs */}
      <circle cx="39" cy="25" r="5.6" fill={strokeColor} />
      <circle cx="61" cy="25" r="5.6" fill={strokeColor} />

      {/* Top bridge with classic left downward hook and straight right end */}
      <path
        d="M25.5 51V45.5C25.5 40.8 29.3 37 34 37H73.5"
        stroke={strokeColor}
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left vertical leg */}
      <rect x="34" y="38.5" width="10" height="36" rx="2.5" fill={strokeColor} />

      {/* Right vertical leg */}
      <rect x="56" y="38.5" width="10" height="36" rx="2.5" fill={strokeColor} />
    </svg>
  );
}
