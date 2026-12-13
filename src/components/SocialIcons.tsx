import {STORE_INFO} from '../data/products';

interface SocialIconsProps {
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Original, colorful social media brand icons ONLY (1 Facebook, 1 TikTok, 1 WhatsApp).
 * Never add social media names or text beside these icons.
 */
export function SocialIcons({size = 'md', className = ''}: SocialIconsProps) {
  const boxClass = size === 'sm' ? 'w-9 h-9' : 'w-10 h-10';
  const iconClass = size === 'sm' ? 'w-5 h-5' : 'w-5 h-5';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Official Facebook Color Icon */}
      <a
        href={STORE_INFO.socials.facebook}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook"
        className={`${boxClass} inline-flex items-center justify-center rounded-lg bg-white border border-black/10 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md`}
      >
        <svg viewBox="0 0 24 24" className={iconClass} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1877F2" />
          <path
            d="M15.6 12.6L16.1 9.5H13.1V7.5C13.1 6.65 13.5 5.85 14.85 5.85H16.25V3.2C16.25 3.2 14.98 2.98 13.78 2.98C11.25 2.98 9.6 4.5 9.6 7.25V9.5H6.85V12.6H9.6V20.5H13.1V12.6H15.6Z"
            fill="#FFFFFF"
          />
        </svg>
      </a>

      {/* Official TikTok Multi-Color Brand Icon */}
      <a
        href={STORE_INFO.socials.tiktok}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="TikTok"
        className={`${boxClass} inline-flex items-center justify-center rounded-lg bg-[#0F0F0F] border border-white/15 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md`}
      >
        <svg viewBox="0 0 24 24" className={iconClass} aria-hidden="true">
          <path
            d="M16.8 6.4C15.9 5.35 15.45 4.1 15.4 2.8H12.4V15.3C12.38 16.78 11.18 17.98 9.7 17.98C8.2 17.98 7 16.77 7 15.27C7 13.78 8.2 12.57 9.7 12.57C9.98 12.57 10.25 12.62 10.5 12.7V9.65C10.23 9.61 9.97 9.59 9.7 9.59C6.55 9.59 4 12.14 4 15.28C4 18.42 6.55 20.97 9.7 20.97C12.85 20.97 15.4 18.42 15.4 15.28V8.88C16.62 9.75 18.1 10.26 19.7 10.26V7.28C18.55 7.28 17.52 6.95 16.8 6.4Z"
            fill="#25F4EE"
            transform="translate(-0.7, -0.5)"
          />
          <path
            d="M16.8 6.4C15.9 5.35 15.45 4.1 15.4 2.8H12.4V15.3C12.38 16.78 11.18 17.98 9.7 17.98C8.2 17.98 7 16.77 7 15.27C7 13.78 8.2 12.57 9.7 12.57C9.98 12.57 10.25 12.62 10.5 12.7V9.65C10.23 9.61 9.97 9.59 9.7 9.59C6.55 9.59 4 12.14 4 15.28C4 18.42 6.55 20.97 9.7 20.97C12.85 20.97 15.4 18.42 15.4 15.28V8.88C16.62 9.75 18.1 10.26 19.7 10.26V7.28C18.55 7.28 17.52 6.95 16.8 6.4Z"
            fill="#FE2C55"
            transform="translate(0.7, 0.5)"
          />
          <path
            d="M16.8 6.4C15.9 5.35 15.45 4.1 15.4 2.8H12.4V15.3C12.38 16.78 11.18 17.98 9.7 17.98C8.2 17.98 7 16.77 7 15.27C7 13.78 8.2 12.57 9.7 12.57C9.98 12.57 10.25 12.62 10.5 12.7V9.65C10.23 9.61 9.97 9.59 9.7 9.59C6.55 9.59 4 12.14 4 15.28C4 18.42 6.55 20.97 9.7 20.97C12.85 20.97 15.4 18.42 15.4 15.28V8.88C16.62 9.75 18.1 10.26 19.7 10.26V7.28C18.55 7.28 17.52 6.95 16.8 6.4Z"
            fill="#FFFFFF"
          />
        </svg>
      </a>

      {/* Official WhatsApp Color Icon */}
      <a
        href={STORE_INFO.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className={`${boxClass} inline-flex items-center justify-center rounded-lg bg-[#25D366] border border-black/10 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md`}
      >
        <WhatsAppGlyph className={iconClass} />
      </a>
    </div>
  );
}

export function WhatsAppGlyph({className = 'w-6 h-6'}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12.02 2.2C6.6 2.2 2.2 6.58 2.2 11.98C2.2 13.78 2.7 15.52 3.63 17.04L2.12 22.02L7.24 20.54C8.7 21.37 10.34 21.8 12.02 21.8C17.44 21.8 21.84 17.42 21.84 12.02C21.84 6.58 17.44 2.2 12.02 2.2ZM17.6 15.93C17.36 16.6 16.22 17.2 15.66 17.28C15.14 17.36 14.48 17.4 13.74 17.16C13.3 17.02 12.72 16.82 11.98 16.5C8.88 15.16 6.86 12.02 6.7 11.82C6.54 11.6 5.44 10.14 5.44 8.62C5.44 7.1 6.24 6.36 6.52 6.04C6.8 5.72 7.14 5.64 7.34 5.64C7.54 5.64 7.74 5.64 7.92 5.65C8.1 5.66 8.35 5.58 8.6 6.18C8.86 6.78 9.46 8.3 9.54 8.46C9.62 8.62 9.68 8.8 9.56 9.02C9.46 9.24 9.4 9.38 9.24 9.56C9.08 9.74 8.9 9.96 8.76 10.1C8.6 10.26 8.44 10.44 8.62 10.74C8.8 11.06 9.42 12.08 10.34 12.9C11.54 13.96 12.54 14.3 12.86 14.44C13.18 14.6 13.36 14.56 13.54 14.36C13.72 14.16 14.34 13.44 14.56 13.12C14.78 12.8 14.98 12.86 15.28 12.96C15.58 13.08 17.16 13.86 17.48 14.02C17.8 14.18 18.02 14.26 18.1 14.4C18.18 14.54 18.18 15.24 17.6 15.93Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
