import {MapPin, Phone, Clock, Lock} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useStore} from '../context/StoreContext';
import {BrandLogo} from './BrandLogo';
import {SocialIcons} from './SocialIcons';

export function Footer() {
  const {categories, settings} = useStore();
  const departments = categories.filter((c) => c.id !== 'all' && !c.parentId);
  const telHref = `tel:+${settings.whatsappNumber.replace(/\D/g, '')}`;

  return (
    <footer className="bg-[#07281F] text-[#E6ECE9] border-t border-[#B8862D]/25">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: JM Crest Logo ONLY */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              to="/"
              className="inline-block rounded-md focus-visible:outline-2 focus-visible:outline-[#D4A84B]"
            >
              <BrandLogo variant="footer" />
            </Link>
            <p className="text-sm leading-relaxed text-[#C2CEC8] max-w-sm">
              Your trusted destination uniting Jalip Traders and Raja Lace &amp; General Store for
              authentic beauty creams, cosmetics, baby essentials, hosiery, gift sets, and fine
              tailoring laces.
            </p>
            <SocialIcons size="md" className="pt-1" />
          </div>

          {/* Column 2: Quick Pages */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-semibold tracking-wider uppercase text-[#D4A84B] font-sans">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-[#D4DFDA] hover:text-[#D4A84B] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="text-[#D4DFDA] hover:text-[#D4A84B] transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-[#D4DFDA] hover:text-[#D4A84B] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-[#D4DFDA] hover:text-[#D4A84B] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-[#D4DFDA] hover:text-[#D4A84B] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Dynamic Departments */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold tracking-wider uppercase text-[#D4A84B] font-sans">
              Collection
            </h3>
            <ul className="space-y-2.5 text-sm">
              {departments.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop/category/${cat.id}`}
                    className="text-[#D4DFDA] hover:text-[#D4A84B] transition-colors"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Storefront Visit */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold tracking-wider uppercase text-[#D4A84B] font-sans">
              Visit Our Stores
            </h3>
            <div className="space-y-3 text-sm text-[#D4DFDA]">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#D4A84B] shrink-0 mt-0.5" />
                <span>
                  Raja Lace &amp; General Store / Jalip Traders, {settings.shortAddress}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#D4A84B] shrink-0" />
                <a
                  href={telHref}
                  className="font-sans font-semibold tabular-nums hover:text-[#D4A84B] transition-colors"
                >
                  {settings.phoneDisplay}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#D4A84B] shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed text-[#B2C2BB]">{settings.hours}</span>
              </div>
              <div className="pt-2">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-md border border-[#D4A84B]/55 bg-[#0B3B2E] px-4 py-2.5 text-sm font-semibold text-[#FAF8F4] shadow-xs transition-colors hover:border-[#D4A84B] hover:bg-[#135342]"
                >
                  <Lock className="h-4 w-4 text-[#D4A84B]" />
                  <span>Admin Panel</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9BB0A7]">
          <p>
            © {new Date().getFullYear()} Jalip Traders &amp; Raja Lace &amp; General Store, Tobah.
          </p>
          <span className="font-sans font-medium tabular-nums">
            Cash on Delivery · Main Bazaar, Tobah
          </span>
        </div>
      </div>
    </footer>
  );
}
