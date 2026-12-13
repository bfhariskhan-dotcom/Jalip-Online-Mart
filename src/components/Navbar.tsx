import {ChevronDown, Menu, ShoppingBag, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {useCart} from '../context/CartContext';
import {CATEGORIES} from '../data/products';
import {BrandLogo} from './BrandLogo';

export function Navbar() {
  const {pathname} = useLocation();
  const {totalItems, openDrawer} = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false);
  const [mobileCollectionOpen, setMobileCollectionOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname.startsWith(to);
  };

  useEffect(() => {
    setMobileOpen(false);
    setDesktopDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDesktopDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#0B3B2E]/10 bg-[#FAF8F4]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 md:h-20 w-full max-w-7xl items-center justify-between gap-3 md:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Logo (JM crest only on mobile, full mark on desktop) */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B3B2E] rounded-md"
        >
          <BrandLogo variant="header" />
        </Link>

        {/* Zone 2: Clean single-line navigation links + Collection dropdown */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
          <Link
            to="/"
            data-active={isActive('/')}
            className={`nav-link-underline text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors ${
              isActive('/') ? 'text-[#0B3B2E]' : 'text-[#47544F] hover:text-[#0B3B2E]'
            }`}
          >
            Home
          </Link>

          {/* Collection Dropdown */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setDesktopDropdownOpen(true)}
            onMouseLeave={() => setDesktopDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDesktopDropdownOpen((prev) => !prev)}
              aria-expanded={desktopDropdownOpen}
              className={`nav-link-underline inline-flex items-center gap-1 text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive('/shop') ? 'text-[#0B3B2E]' : 'text-[#47544F] hover:text-[#0B3B2E]'
              }`}
            >
              <span>Collection</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  desktopDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {desktopDropdownOpen && (
              <div className="absolute left-0 top-full pt-2.5 w-60 z-50">
                <div className="rounded-lg border border-[#0B3B2E]/12 bg-white p-2 shadow-xl">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      to={cat.id === 'all' ? '/shop' : `/shop?category=${cat.id}`}
                      onClick={() => setDesktopDropdownOpen(false)}
                      className="block rounded-md px-3.5 py-2 text-sm font-medium text-[#141A18] hover:bg-[#F2EDE3] hover:text-[#0B3B2E] transition-colors"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/services"
            data-active={isActive('/services')}
            className={`nav-link-underline text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors ${
              isActive('/services') ? 'text-[#0B3B2E]' : 'text-[#47544F] hover:text-[#0B3B2E]'
            }`}
          >
            Services
          </Link>

          <Link
            to="/about"
            data-active={isActive('/about')}
            className={`nav-link-underline text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors ${
              isActive('/about') ? 'text-[#0B3B2E]' : 'text-[#47544F] hover:text-[#0B3B2E]'
            }`}
          >
            About Us
          </Link>

          <Link
            to="/contact"
            data-active={isActive('/contact')}
            className={`nav-link-underline text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors ${
              isActive('/contact') ? 'text-[#0B3B2E]' : 'text-[#47544F] hover:text-[#0B3B2E]'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Zone 3: Icon-Only Bag Button + 3-Line Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open shopping bag (${totalItems} items)`}
            className="relative inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-md bg-[#0B3B2E] text-[#FAF8F4] shadow-xs transition-all duration-200 hover:bg-[#135342] cursor-pointer"
          >
            <ShoppingBag className="h-5 w-5 text-[#FAF8F4]" />
            <span className="absolute -top-1.5 -right-1.5 inline-flex min-w-[20px] h-5 items-center justify-center rounded-md bg-[#B8862D] px-1 text-[11px] font-sans font-bold tabular-nums text-white shadow-xs">
              {totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-md border border-[#0B3B2E]/15 bg-white text-[#0B3B2E] transition-colors hover:bg-[#F2EDE3] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer with Collection Dropdown */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-[#0B3B2E]/10 bg-[#FAF8F4] px-4 py-4 shadow-lg"
        >
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={`rounded-md px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive('/') ? 'bg-[#0B3B2E] text-[#FAF8F4]' : 'text-[#141A18] hover:bg-[#F2EDE3]'
              }`}
            >
              Home
            </Link>

            <div>
              <button
                type="button"
                onClick={() => setMobileCollectionOpen((prev) => !prev)}
                aria-expanded={mobileCollectionOpen}
                className={`flex w-full items-center justify-between rounded-md px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                  isActive('/shop')
                    ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                    : 'text-[#141A18] hover:bg-[#F2EDE3]'
                }`}
              >
                <span>Collection</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    mobileCollectionOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {mobileCollectionOpen && (
                <div className="mt-1 ml-3 border-l border-[#0B3B2E]/15 pl-3 space-y-1">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      to={cat.id === 'all' ? '/shop' : `/shop?category=${cat.id}`}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-md px-3 py-2 text-sm font-medium text-[#47544F] hover:bg-[#F2EDE3] hover:text-[#0B3B2E]"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/services"
              onClick={() => setMobileOpen(false)}
              className={`rounded-md px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive('/services')
                  ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                  : 'text-[#141A18] hover:bg-[#F2EDE3]'
              }`}
            >
              Services
            </Link>

            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className={`rounded-md px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive('/about')
                  ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                  : 'text-[#141A18] hover:bg-[#F2EDE3]'
              }`}
            >
              About Us
            </Link>

            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className={`rounded-md px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive('/contact')
                  ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                  : 'text-[#141A18] hover:bg-[#F2EDE3]'
              }`}
            >
              Contact
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
