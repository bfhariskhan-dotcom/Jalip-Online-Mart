import {Search, SlidersHorizontal} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {useNavigate, useParams, useSearchParams} from 'react-router-dom';
import {Breadcrumbs, buildBreadcrumbSchema} from '../components/Breadcrumbs';
import {DocumentMeta} from '../components/DocumentMeta';
import {ProductCard} from '../components/ProductCard';
import {useStore} from '../context/StoreContext';
import {CategoryId} from '../data/products';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function ShopPage() {
  const {products, categories, settings} = useStore();
  const {categoryId: routeCategoryId, subcategoryId: routeSubcategoryId} = useParams<{
    categoryId?: string;
    subcategoryId?: string;
  }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const mainCategories = useMemo(
    () => categories.filter((c) => !c.parentId),
    [categories],
  );
  const queryParam = searchParams.get('q') || '';
  const rawCategory = routeCategoryId || searchParams.get('category') || 'all';
  const resolvedCategory: CategoryId = mainCategories.some((c) => c.id === rawCategory)
    ? rawCategory
    : 'all';

  const childSubcategories = useMemo(
    () =>
      resolvedCategory === 'all'
        ? []
        : categories.filter((c) => c.parentId === resolvedCategory),
    [categories, resolvedCategory],
  );

  const rawSub = routeSubcategoryId || searchParams.get('sub') || '';
  const resolvedSubcategory = childSubcategories.some((s) => s.id === rawSub) ? rawSub : '';

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>(resolvedCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(resolvedSubcategory);
  const [query, setQuery] = useState(queryParam);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  useEffect(() => {
    setSelectedCategory(resolvedCategory);
  }, [resolvedCategory]);

  useEffect(() => {
    setSelectedSubcategory(resolvedSubcategory);
  }, [resolvedSubcategory]);

  useEffect(() => {
    setQuery(queryParam);
  }, [queryParam]);

  const handleCategoryChange = (id: CategoryId) => {
    setSelectedCategory(id);
    setSelectedSubcategory('');
    const trimmedQ = query.trim();
    const qs = trimmedQ ? `?q=${encodeURIComponent(trimmedQ)}` : '';
    if (id === 'all') {
      navigate(`/shop${qs}`);
    } else {
      navigate(`/shop/category/${id}${qs}`);
    }
  };

  const handleSubcategoryChange = (subId: string) => {
    setSelectedSubcategory(subId);
    const trimmedQ = query.trim();
    const qs = trimmedQ ? `?q=${encodeURIComponent(trimmedQ)}` : '';
    if (!subId) {
      navigate(`/shop/category/${selectedCategory}${qs}`);
    } else {
      navigate(`/shop/category/${selectedCategory}/${subId}${qs}`);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchesSub = !selectedSubcategory || p.subcategory === selectedSubcategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        (p.subcategoryLabel && p.subcategoryLabel.toLowerCase().includes(q)) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.shopSource.toLowerCase().includes(q);
      return matchesCat && matchesSub && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, selectedSubcategory, query, sortBy]);

  const activeCategoryMeta = mainCategories.find((c) => c.id === selectedCategory) ?? mainCategories[0];
  const activeSubcategoryMeta = childSubcategories.find((s) => s.id === selectedSubcategory);

  const canonicalPath =
    selectedCategory === 'all'
      ? '/shop'
      : selectedSubcategory
        ? `/shop/category/${selectedCategory}/${selectedSubcategory}`
        : `/shop/category/${selectedCategory}`;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const breadcrumbItems =
    selectedCategory === 'all'
      ? [{label: 'Home', to: '/'}, {label: 'Shop'}]
      : activeSubcategoryMeta
        ? [
            {label: 'Home', to: '/'},
            {label: 'Shop', to: '/shop'},
            {label: activeCategoryMeta?.label ?? 'Category', to: `/shop/category/${selectedCategory}`},
            {label: activeSubcategoryMeta.label},
          ]
        : [
            {label: 'Home', to: '/'},
            {label: 'Shop', to: '/shop'},
            {label: activeCategoryMeta?.label ?? 'Category'},
          ];

  const headingLabel = activeSubcategoryMeta
    ? `${activeCategoryMeta?.label} – ${activeSubcategoryMeta.label}`
    : activeCategoryMeta?.label ?? 'All Products';

  const headingSummary =
    (activeSubcategoryMeta?.summary && activeSubcategoryMeta.summary.trim()) ||
    activeCategoryMeta?.summary ||
    '';

  const pageTitle =
    selectedCategory === 'all'
      ? `All Products – ${settings.brandName}`
      : activeSubcategoryMeta
        ? `${activeSubcategoryMeta.label} (${activeCategoryMeta?.label}) – ${settings.brandName}`
        : `${activeCategoryMeta?.label} – ${settings.brandName}`;
  const pageDescription =
    selectedCategory === 'all'
      ? 'Browse beauty creams, cosmetics, baby care, hosiery, gift sets, tailoring laces, and general store items at Jalip Online Mart.'
      : `${headingLabel}: ${headingSummary}. Cash on Delivery from Jalip Online Mart, Main Bazaar Tobah.`;

  const collectionSchema = [
    buildBreadcrumbSchema(breadcrumbItems, origin),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: headingLabel,
      description: pageDescription,
      url: `${origin}${canonicalPath}`,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: filteredProducts.length,
        itemListElement: filteredProducts.slice(0, 24).map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${origin}/product/${p.slug}`,
          name: p.name,
        })),
      },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
      <DocumentMeta
        title={pageTitle}
        description={pageDescription}
        keywords={`${headingLabel}, Jalip Online Mart, Jalip Traders, Raja Lace, Tobah, Cash on Delivery`}
        canonicalPath={canonicalPath}
        ogImage={activeSubcategoryMeta?.image || activeCategoryMeta?.image}
        robots={query.trim() ? 'noindex, follow' : 'index, follow'}
        schema={collectionSchema}
      />

      <Breadcrumbs items={breadcrumbItems} className="mb-5" />

      {/* Page Header */}
      <div className="border-b border-[#0B3B2E]/10 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8862D]">
          Store Catalog
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A18]">
          {headingLabel}
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#55615C]">{headingSummary}</p>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55615C]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search creams, cosmetics, baby care, laces..."
              aria-label="Search products"
              className="w-full rounded-md border border-[#0B3B2E]/20 bg-white py-2.5 pl-10 pr-4 text-sm text-[#141A18] placeholder:text-[#85918C] focus:border-[#0B3B2E] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="font-sans text-xs font-semibold tabular-nums text-[#55615C]">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
            </span>
            <div className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#55615C]" />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-md border border-[#0B3B2E]/20 bg-white px-3 py-2 text-xs font-semibold text-[#141A18] focus:border-[#0B3B2E] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {mainCategories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                    : 'border border-[#0B3B2E]/15 bg-white text-[#47544F] hover:border-[#0B3B2E]/35 hover:text-[#141A18]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Subcategory Filter Bar (Shown when active Main Category has Subcategories) */}
        {childSubcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#0B3B2E]/10 bg-[#F2EDE3]/70 p-2.5">
            <span className="px-1.5 text-[11px] font-bold uppercase tracking-wider text-[#55615C]">
              Subcategories:
            </span>
            <button
              type="button"
              onClick={() => handleSubcategoryChange('')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !selectedSubcategory
                  ? 'bg-[#B8862D] text-white'
                  : 'border border-[#0B3B2E]/15 bg-white text-[#47544F] hover:text-[#141A18]'
              }`}
            >
              All {activeCategoryMeta?.label}
            </button>
            {childSubcategories.map((sub) => {
              const active = selectedSubcategory === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSubcategoryChange(sub.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#B8862D] text-white'
                      : 'border border-[#0B3B2E]/15 bg-white text-[#47544F] hover:text-[#141A18]'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2-Column Mobile Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-12 rounded-lg border border-[#0B3B2E]/10 bg-white px-6 py-16 text-center">
          <h2 className="text-xl font-semibold text-[#141A18]">No matching products found</h2>
          <p className="mt-2 text-sm text-[#55615C]">
            {products.length === 0
              ? 'New products are being added to our Main Bazaar catalog. Please check back shortly or message us on WhatsApp.'
              : 'Try clearing your search filter or switching to All Products.'}
          </p>
          {(query || selectedCategory !== 'all' || selectedSubcategory) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                handleCategoryChange('all');
              }}
              className="mt-5 rounded-md bg-[#0B3B2E] px-5 py-2.5 text-sm font-semibold text-[#FAF8F4] hover:bg-[#135342] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
