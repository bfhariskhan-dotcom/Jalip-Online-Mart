import {Search, SlidersHorizontal} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {DocumentMeta} from '../components/DocumentMeta';
import {ProductCard} from '../components/ProductCard';
import {useStore} from '../context/StoreContext';
import {CategoryId} from '../data/products';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function ShopPage() {
  const {products, categories, settings} = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = (searchParams.get('category') as CategoryId) || 'all';

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>(
    categories.some((c) => c.id === initialCategory) ? initialCategory : 'all',
  );
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  useEffect(() => {
    const paramCat = searchParams.get('category') as CategoryId | null;
    if (paramCat && categories.some((c) => c.id === paramCat)) {
      setSelectedCategory(paramCat);
    } else if (!paramCat) {
      setSelectedCategory('all');
    }
  }, [searchParams, categories]);

  const handleCategoryChange = (id: CategoryId) => {
    setSelectedCategory(id);
    if (id === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams, {replace: true});
    } else {
      setSearchParams({category: id}, {replace: true});
    }
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.shopSource.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, query, sortBy]);

  const activeCategoryMeta = categories.find((c) => c.id === selectedCategory) ?? categories[0];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <DocumentMeta
        title={`${activeCategoryMeta?.label ?? 'Shop'} – ${settings.brandName}`}
        description="Browse beauty creams, cosmetics, baby care, hosiery, gift sets, tailoring laces, and general store items at Jalip Online Mart."
      />

      {/* Page Header */}
      <div className="border-b border-[#0B3B2E]/10 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8862D]">
          Store Catalog
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A18]">
          {activeCategoryMeta?.label ?? 'All Products'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#55615C]">
          {activeCategoryMeta?.summary ?? ''}
        </p>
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

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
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
      </div>

      {/* 2-Column Mobile Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-12 rounded-lg border border-[#0B3B2E]/10 bg-white px-6 py-16 text-center">
          <h2 className="text-xl font-semibold text-[#141A18]">No matching products found</h2>
          <p className="mt-2 text-sm text-[#55615C]">
            Try clearing your search filter or switching to All Products.
          </p>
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
