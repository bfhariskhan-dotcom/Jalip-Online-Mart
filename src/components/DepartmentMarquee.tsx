import {Link} from 'react-router-dom';
import {useStore} from '../context/StoreContext';

export function DepartmentMarquee() {
  const {settings} = useStore();
  const items = settings.marqueeItems ?? [];
  if (items.length === 0) return null;

  const repeated = [...items, ...items];

  return (
    <div className="marquee-wrapper w-full overflow-hidden border-y border-[#B8862D]/25 bg-[#0B3B2E] py-3.5 text-[#FAF8F4]">
      <div className="animate-marquee flex items-center gap-8">
        {repeated.map((item, idx) => (
          <Link
            key={`${item.label}-${idx}`}
            to={item.to || '/shop'}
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
