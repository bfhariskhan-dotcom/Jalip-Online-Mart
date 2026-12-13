import {Link} from 'react-router-dom';

const MARQUEE_ITEMS = [
  {label: 'Beauty Creams & Serums', to: '/shop?category=beauty-creams'},
  {label: 'Fine Cosmetics & Compacts', to: '/shop?category=cosmetics'},
  {label: 'Gentle Baby Care', to: '/shop?category=baby-care'},
  {label: 'Hosiery & Gift Hampers', to: '/shop?category=hosiery-gifts'},
  {label: 'Bridal Laces & Zari Trims', to: '/shop?category=tailoring-lace'},
  {label: 'Tailoring Threads & Ribbons', to: '/shop?category=tailoring-lace'},
  {label: 'General Store Essentials', to: '/shop?category=general-store'},
  {label: 'Jalip Traders · Raja Lace Toba', to: '/about'},
];

export function DepartmentMarquee() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="marquee-wrapper w-full overflow-hidden border-y border-[#B8862D]/25 bg-[#0B3B2E] py-3.5 text-[#FAF8F4]">
      <div className="animate-marquee flex items-center gap-8">
        {repeated.map((item, idx) => (
          <Link
            key={`${item.label}-${idx}`}
            to={item.to}
            className="inline-flex items-center gap-8 text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[#EDE6D8] hover:text-[#D4A84B] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{item.label}</span>
            <span aria-hidden="true" className="text-[#B8862D]">
              /
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
