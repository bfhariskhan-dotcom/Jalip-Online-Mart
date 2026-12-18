import {ArrowLeft, Search, ShoppingBag} from 'lucide-react';
import {Link} from 'react-router-dom';
import {DocumentMeta} from '../components/DocumentMeta';
import {useStore} from '../context/StoreContext';

export function NotFoundPage() {
  const {categories, settings} = useStore();
  const departments = categories.filter((c) => c.id !== 'all');

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 text-center">
      <DocumentMeta
        title={`Page Not Found – ${settings.brandName}`}
        description={`The requested page could not be found at ${settings.brandName}. Browse our store categories or return home.`}
        robots="noindex, nofollow"
        canonicalPath="/404"
      />

      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8862D]">404 Error</p>
      <h1 className="mt-3 text-3xl sm:text-5xl font-bold text-[#141A18]">
        This Store Page Could Not Be Found
      </h1>
      <p className="mt-4 mx-auto max-w-xl text-sm sm:text-base text-[#55615C] leading-relaxed">
        The link may be outdated or the item moved. Browse our departments below or visit the
        main catalog at {settings.brandName}.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-md bg-[#0B3B2E] px-5 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 rounded-md border border-[#0B3B2E]/25 bg-white px-5 py-3 text-sm font-semibold text-[#0B3B2E] hover:bg-[#F2EDE3] transition-colors"
        >
          <ShoppingBag className="h-4 w-4 text-[#B8862D]" />
          <span>Browse All Products</span>
        </Link>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 rounded-md border border-[#0B3B2E]/25 bg-white px-5 py-3 text-sm font-semibold text-[#0B3B2E] hover:bg-[#F2EDE3] transition-colors"
        >
          <Search className="h-4 w-4" />
          <span>Contact Counter</span>
        </Link>
      </div>

      {departments.length > 0 && (
        <div className="mt-12 border-t border-[#0B3B2E]/10 pt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#55615C]">
            Shop by Department
          </h2>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {departments.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop/category/${cat.id}`}
                className="rounded-md border border-[#0B3B2E]/15 bg-white px-4 py-2 text-xs font-semibold text-[#141A18] hover:border-[#0B3B2E] hover:text-[#0B3B2E] transition-colors"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
