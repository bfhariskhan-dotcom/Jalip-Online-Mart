interface BrandLogoProps {
  variant?: 'header' | 'crest' | 'footer';
  className?: string;
}

/**
 * Bespoke JM brand logo artwork.
 * - `crest` / `footer`: Pure JM Royal Crest emblem ONLY (zero text beside or after JM).
 * - `header`: Full wordmark on desktop, compact JM crest on mobile so nothing overflows.
 */
export function BrandLogo({variant = 'header', className = ''}: BrandLogoProps) {
  const isFooter = variant === 'footer';
  const isCrestOnly = variant === 'crest' || isFooter;

  const crestBg = isFooter ? '#124F3E' : '#0B3B2E';
  const accentFill = isFooter ? '#D4A84B' : '#B8862D';

  const CrestSvg = ({sizeClass}: {sizeClass: string}) => (
    <svg
      viewBox="0 0 68 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="JM"
      className={`block w-auto select-none ${sizeClass}`}
    >
      <rect x="4" y="4" width="60" height="60" rx="10" fill={crestBg} />
      <rect
        x="8.5"
        y="8.5"
        width="51"
        height="51"
        rx="7"
        stroke={accentFill}
        strokeWidth="1.6"
      />
      <path
        d="M34 14L49 34L34 54L19 34L34 14Z"
        stroke={accentFill}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Monogram J */}
      <path
        d="M35.5 21V38.5C35.5 41.5 33.4 43.5 30.2 43.5C27.8 43.5 26 42.2 25.4 40.2"
        stroke="#FAF8F4"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="35.5" cy="17.5" r="1.8" fill={accentFill} />
      {/* Monogram M */}
      <path
        d="M41 42.5V26L45.5 33.5L50 26V42.5"
        stroke={accentFill}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (isCrestOnly) {
    return (
      <div className={`inline-flex items-center shrink-0 ${className}`}>
        <CrestSvg sizeClass={isFooter ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-11 w-11'} />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center shrink-0 ${className}`}>
      {/* Mobile (< md): Clean JM Crest only so header never clips against the right edge */}
      <span className="md:hidden">
        <CrestSvg sizeClass="h-11 w-11" />
      </span>

      {/* Desktop (md+): Full Header Brand Logo */}
      <svg
        viewBox="0 0 320 74"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Jalip Online Mart"
        className="hidden md:block h-12 lg:h-14 w-auto select-none"
      >
        <g>
          <rect x="4" y="7" width="60" height="60" rx="10" fill="#0B3B2E" />
          <rect x="8.5" y="11.5" width="51" height="51" rx="7" stroke="#B8862D" strokeWidth="1.6" />
          <path
            d="M34 17L49 37L34 57L19 37L34 17Z"
            stroke="#B8862D"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M35.5 24V41.5C35.5 44.5 33.4 46.5 30.2 46.5C27.8 46.5 26 45.2 25.4 43.2"
            stroke="#FAF8F4"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="35.5" cy="20.5" r="1.8" fill="#B8862D" />
          <path
            d="M41 45.5V29L45.5 36.5L50 29V45.5"
            stroke="#B8862D"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        <text
          x="78"
          y="36"
          fill="#0B3B2E"
          fontFamily="'Playfair Display', Georgia, serif"
          fontWeight="700"
          fontSize="26"
          letterSpacing="0.03em"
        >
          JALIP
        </text>
        <text
          x="166"
          y="36"
          fill="#B8862D"
          fontFamily="'Playfair Display', Georgia, serif"
          fontWeight="600"
          fontSize="22"
          fontStyle="italic"
        >
          Online
        </text>
        <text
          x="241"
          y="36"
          fill="#0B3B2E"
          fontFamily="'Playfair Display', Georgia, serif"
          fontWeight="700"
          fontSize="24"
          letterSpacing="0.03em"
        >
          MART
        </text>
        <line x1="78" y1="45" x2="122" y2="45" stroke="#B8862D" strokeWidth="1.5" />
        <text
          x="130"
          y="50"
          fill="#4D5C56"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          fontWeight="600"
          fontSize="9.5"
          letterSpacing="0.22em"
        >
          JALIP TRADERS · RAJA LACE
        </text>
      </svg>
    </div>
  );
}
