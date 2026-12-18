import {ChevronRight} from 'lucide-react';
import {Fragment} from 'react';
import {Link} from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[], origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      ...(item.to ? {item: `${origin}${item.to}`} : {}),
    })),
  };
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  inverted?: boolean;
}

export function Breadcrumbs({items, className = '', inverted = false}: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-xs ${
        inverted ? 'text-[#C8D6D0]' : 'text-[#55615C]'
      } ${className}`}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className={
                  inverted
                    ? 'hover:text-[#D4A84B] transition-colors'
                    : 'hover:text-[#0B3B2E] transition-colors'
                }
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? 'page' : undefined}
                className={`font-medium truncate max-w-[220px] sm:max-w-none ${
                  inverted ? 'text-[#FAF8F4]' : 'text-[#141A18]'
                }`}
              >
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
