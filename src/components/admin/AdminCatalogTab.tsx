import {Copy, Edit3, Film, Images, Loader2, Plus, Search, Star, Trash2, X} from 'lucide-react';
import {ChangeEvent, FormEvent, useRef, useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {CategoryMeta, formatPKR, isVideoMedia, Product} from '../../data/products';
import {ImageUploaderField} from './ImageUploaderField';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_PRODUCT = (defaultCategory: string, defaultCategoryLabel: string): Product => ({
  id: '',
  slug: '',
  name: '',
  category: defaultCategory,
  categoryLabel: defaultCategoryLabel,
  subcategory: '',
  subcategoryLabel: '',
  shopSource: 'Jalip Traders',
  price: 0,
  compareAtPrice: undefined,
  unit: '1 Pack / Piece',
  image: '',
  fallbackImage: '/src/assets/images/prod_beauty_cream_1797154200057.jpg',
  gallery: [],
  shortDescription: '',
  description: '',
  highlights: ['Genuine fresh retail stock'],
  specifications: [{label: 'Counter', value: 'Jalip Traders'}],
  variants: [{id: 'standard', label: 'Standard Pack', priceOffset: 0}],
  stockStatus: 'In Stock',
  featured: false,
  sortOrder: 99,
});

const EMPTY_CATEGORY: CategoryMeta = {
  id: '',
  label: '',
  summary: '',
  image: '',
  fallbackImage: '/src/assets/images/hero_jalip_boutique_1797154200970.jpg',
  sortOrder: 10,
};

export function AdminCatalogTab() {
  const {
    products,
    categories,
    saveProduct,
    duplicateProduct,
    deleteProduct,
    deleteAllProducts,
    saveCategory,
    deleteCategory,
    uploadMedia,
  } = useStore();

  const [subTab, setSubTab] = useState<'products' | 'categories'>('products');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const realCategories = categories.filter((c) => c.id !== 'all');
  const mainCategories = realCategories.filter((c) => !c.parentId);
  const subcategories = realCategories.filter((c) => Boolean(c.parentId));

  // Product Editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [multiUploadStatus, setMultiUploadStatus] = useState('');
  const [multiUploading, setMultiUploading] = useState(false);
  const multiFileRef = useRef<HTMLInputElement | null>(null);
  const [prodNotice, setProdNotice] = useState('');
  const [confirmDeleteProd, setConfirmDeleteProd] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  // Category Editor state
  const [editingCategory, setEditingCategory] = useState<CategoryMeta | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);
  const [catNotice, setCatNotice] = useState('');
  const [confirmDeleteCat, setConfirmDeleteCat] = useState<string | null>(null);

  const filteredProducts = products.filter((p) => {
    const matchesCat = catFilter === 'all' || p.category === catFilter;
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const openProductEditor = (product: Product) => {
    const normalizedGallery =
      product.gallery && product.gallery.length > 0
        ? product.gallery
        : product.image
          ? [
              {
                src: product.image,
                alt: product.name,
                fallback: product.fallbackImage || product.image,
              },
            ]
          : [];
    setEditingProduct({
      ...product,
      gallery: normalizedGallery,
    });
    setMultiUploadStatus('');
    setProdNotice('');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const cleanGallery = (editingProduct.gallery || [])
      .map((g) => {
        const src = g.src.trim();
        const mediaType: 'image' | 'video' =
          g.mediaType || (isVideoMedia(src) ? 'video' : 'image');
        return {
          src,
          alt: g.alt?.trim() || editingProduct.name.trim(),
          fallback: g.fallback?.trim() || src,
          mediaType,
        };
      })
      .filter((g) => g.src.length > 0);

    const primaryUrl = cleanGallery[0]?.src || editingProduct.image.trim();
    if (!editingProduct.name.trim() || !primaryUrl) {
      setProdNotice('Product Name and at least one Photo or Video are required.');
      return;
    }

    const finalGallery =
      cleanGallery.length > 0
        ? cleanGallery
        : [
            {
              src: primaryUrl,
              alt: editingProduct.name.trim(),
              fallback: primaryUrl,
              mediaType: isVideoMedia(primaryUrl) ? ('video' as const) : ('image' as const),
            },
          ];

    const coverItem =
      finalGallery.find((g) => !isVideoMedia(g.src, g.mediaType)) || finalGallery[0];

    setSavingProduct(true);
    setProdNotice('');
    try {
      const catObj = mainCategories.find((c) => c.id === editingProduct.category);
      const subObj = editingProduct.subcategory
        ? subcategories.find((s) => s.id === editingProduct.subcategory)
        : undefined;
      const nextSlug = editingProduct.slug.trim() || slugify(editingProduct.name);

      await saveProduct({
        ...editingProduct,
        slug: nextSlug,
        image: coverItem.src,
        fallbackImage: coverItem.fallback || coverItem.src,
        categoryLabel: catObj?.label || editingProduct.categoryLabel,
        subcategory: subObj?.id || '',
        subcategoryLabel: subObj?.label || '',
        gallery: finalGallery,
        shortDescription: editingProduct.shortDescription.trim(),
        description: editingProduct.description.trim(),
        highlights: editingProduct.highlights.filter((h) => h.trim()),
        specifications: editingProduct.specifications.filter((s) => s.label.trim() && s.value.trim()),
        variants:
          editingProduct.variants.length > 0
            ? editingProduct.variants.map((v) => ({
                id: v.id || slugify(v.label) || 'std',
                label: v.label || 'Standard',
                priceOffset: Number(v.priceOffset) || 0,
              }))
            : [{id: 'standard', label: editingProduct.unit || 'Standard', priceOffset: 0}],
      });
      setEditingProduct(null);
      setProdNotice('Product saved to Firestore.');
    } catch (err) {
      setProdNotice(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setSavingProduct(true);
    setProdNotice('');
    try {
      await deleteProduct(id);
      if (editingProduct?.id === id) {
        setEditingProduct(null);
      }
      setConfirmDeleteProd(null);
      setProdNotice('Product deleted permanently.');
    } catch (err) {
      setProdNotice(err instanceof Error ? err.message : 'Failed to delete product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteAllProducts = async () => {
    setSavingProduct(true);
    setProdNotice('');
    try {
      const removed = await deleteAllProducts();
      setEditingProduct(null);
      setConfirmDeleteAll(false);
      setProdNotice(`Deleted ${removed} products from store database.`);
    } catch (err) {
      setProdNotice(err instanceof Error ? err.message : 'Failed to delete all products.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDuplicateProduct = async (product: Product) => {
    setDuplicatingId(product.id);
    setProdNotice('');
    try {
      const copy = await duplicateProduct(product);
      setProdNotice(`Duplicated "${product.name}" as "${copy.name}".`);
    } catch (err) {
      setProdNotice(err instanceof Error ? err.message : 'Failed to duplicate product.');
    } finally {
      setDuplicatingId(null);
    }
  };

  const handleMultiMediaUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || !editingProduct) return;

    const files = Array.from(fileList).filter((f) => {
      if (f.type.startsWith('image/')) return f.size <= 20 * 1024 * 1024;
      if (f.type.startsWith('video/')) return f.size <= 60 * 1024 * 1024;
      return false;
    });
    if (files.length === 0) {
      setMultiUploadStatus(
        'Please select valid images (max 20 MB) or videos (max 60 MB).',
      );
      return;
    }

    setMultiUploading(true);
    setMultiUploadStatus(`Uploading 1 of ${files.length} files...`);

    const uploadedItems: Array<{url: string; mediaType: 'image' | 'video'}> = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      setMultiUploadStatus(`Uploading ${i + 1} of ${files.length} files...`);
      try {
        const result = await uploadMedia(files[i]);
        uploadedItems.push(result);
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Failed ${files[i].name}`);
      }
    }

    if (uploadedItems.length > 0) {
      setEditingProduct((prev) => {
        if (!prev) return prev;
        const existing = (prev.gallery || []).filter((g) => g.src.trim().length > 0);
        const appended = uploadedItems.map((item) => ({
          src: item.url,
          alt: prev.name || 'Product media',
          fallback: item.url,
          mediaType: item.mediaType,
        }));
        const nextGallery = [...existing, ...appended];
        const firstImage =
          nextGallery.find((g) => !isVideoMedia(g.src, g.mediaType)) || nextGallery[0];
        const firstSrc = firstImage?.src || prev.image;

        return {
          ...prev,
          image: firstSrc,
          fallbackImage: prev.fallbackImage || firstSrc,
          gallery: nextGallery,
        };
      });
    }

    if (errors.length > 0) {
      setMultiUploadStatus(
        `Uploaded ${uploadedItems.length}/${files.length}. Error: ${errors[0]}`,
      );
    } else {
      setMultiUploadStatus(
        `Successfully uploaded ${uploadedItems.length} ${uploadedItems.length === 1 ? 'file' : 'files'}.`,
      );
    }

    setMultiUploading(false);
    if (multiFileRef.current) {
      multiFileRef.current.value = '';
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    const isSub = Boolean(editingCategory.parentId);
    if (!editingCategory.label.trim()) {
      setCatNotice('Category Label is required.');
      return;
    }
    if (!isSub && !editingCategory.image.trim()) {
      setCatNotice('Main Category requires a Category Image.');
      return;
    }

    const parentCat = isSub
      ? mainCategories.find((c) => c.id === editingCategory.parentId)
      : undefined;
    const resolvedImage =
      editingCategory.image.trim() ||
      parentCat?.image ||
      '/src/assets/images/hero_jalip_boutique_1797154200970.jpg';

    setSavingCategory(true);
    setCatNotice('');
    try {
      const catId = editingCategory.id.trim() || slugify(editingCategory.label);
      await saveCategory({
        ...editingCategory,
        id: catId,
        image: resolvedImage,
        fallbackImage: editingCategory.fallbackImage || resolvedImage,
        parentId: editingCategory.parentId || '',
      });
      setEditingCategory(null);
      setCatNotice(isSub ? 'Subcategory saved to Firestore.' : 'Category saved to Firestore.');
    } catch (err) {
      setCatNotice(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setSavingCategory(true);
    setCatNotice('');
    try {
      await deleteCategory(id);
      setConfirmDeleteCat(null);
      setCatNotice('Category deleted.');
    } catch (err) {
      setCatNotice(err instanceof Error ? err.message : 'Failed to delete category.');
    } finally {
      setSavingCategory(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0B3B2E]/10 pb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('products')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'products'
                ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                : 'border border-[#0B3B2E]/15 bg-white text-[#47544F] hover:bg-[#F2EDE3]'
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('categories')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'categories'
                ? 'bg-[#0B3B2E] text-[#FAF8F4]'
                : 'border border-[#0B3B2E]/15 bg-white text-[#47544F] hover:bg-[#F2EDE3]'
            }`}
          >
            Categories ({realCategories.length})
          </button>
        </div>

        {subTab === 'products' ? (
          <div className="flex flex-wrap items-center gap-2">
            {products.length > 0 && (
              confirmDeleteAll ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={savingProduct}
                    onClick={handleDeleteAllProducts}
                    className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{savingProduct ? 'Deleting...' : `Confirm Delete All (${products.length})`}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAll(false)}
                    className="rounded-md border border-[#0B3B2E]/20 bg-white px-3 py-2 text-xs font-semibold text-[#141A18] hover:bg-[#F2EDE3] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteAll(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete All Products</span>
                </button>
              )
            )}
            <button
              type="button"
              onClick={() =>
                openProductEditor(
                  EMPTY_PRODUCT(
                    mainCategories[0]?.id || 'beauty-creams',
                    mainCategories[0]?.label || 'Beauty & Creams',
                  ),
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md bg-[#B8862D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a37523] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Product</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditingCategory({...EMPTY_CATEGORY, sortOrder: realCategories.length + 1});
              setCatNotice('');
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#B8862D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a37523] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Category</span>
          </button>
        )}
      </div>

      {/* PRODUCTS TAB */}
      {subTab === 'products' && (
        <div className="space-y-5">
          {prodNotice && (
            <div className="rounded-md border border-[#0B3B2E]/20 bg-[#F2EDE3] px-4 py-2.5 text-xs font-medium text-[#0B3B2E]">
              {prodNotice}
            </div>
          )}

          {/* Product Editor Panel */}
          {editingProduct && (
            <form
              onSubmit={handleSaveProduct}
              className="rounded-lg border border-[#0B3B2E]/20 bg-white p-5 sm:p-6 shadow-sm space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#0B3B2E]/10 pb-3">
                <h3 className="text-base font-bold text-[#141A18]">
                  {editingProduct.id ? `Edit: ${editingProduct.name}` : 'Create New Product'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded p-1 text-[#55615C] hover:bg-[#F2EDE3] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: e.target.value,
                        slug: editingProduct.id ? editingProduct.slug : slugify(e.target.value),
                      })
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.slug}
                    onChange={(e) => setEditingProduct({...editingProduct, slug: e.target.value})}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Main Category *
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => {
                      const found = mainCategories.find((c) => c.id === e.target.value);
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value,
                        categoryLabel: found?.label || e.target.value,
                        subcategory: '',
                        subcategoryLabel: '',
                      });
                    }}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  >
                    {mainCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Subcategory (Optional)
                  </label>
                  <select
                    value={editingProduct.subcategory || ''}
                    onChange={(e) => {
                      const subObj = subcategories.find(
                        (s) => s.id === e.target.value && s.parentId === editingProduct.category,
                      );
                      setEditingProduct({
                        ...editingProduct,
                        subcategory: subObj?.id || '',
                        subcategoryLabel: subObj?.label || '',
                      });
                    }}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  >
                    <option value="">None (Main Category Only)</option>
                    {subcategories
                      .filter((s) => s.parentId === editingProduct.category)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Counter / Shop Source
                  </label>
                  <select
                    value={editingProduct.shopSource}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shopSource: e.target.value as Product['shopSource'],
                      })
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  >
                    <option value="Jalip Traders">Jalip Traders</option>
                    <option value="Raja Lace & General Store">Raja Lace &amp; General Store</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Price (PKR) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({...editingProduct, price: Number(e.target.value)})
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans tabular-nums focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Compare-At Price (Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.compareAtPrice ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans tabular-nums focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">Unit *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.unit}
                    onChange={(e) => setEditingProduct({...editingProduct, unit: e.target.value})}
                    placeholder="e.g. 50g Jar, 1 Yard, 12 Spools"
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Stock Status
                  </label>
                  <select
                    value={editingProduct.stockStatus}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stockStatus: e.target.value as Product['stockStatus'],
                      })
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="Fresh Stock">Fresh Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>

                <div className="flex items-center gap-4 pt-5">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#141A18] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.featured)}
                      onChange={(e) =>
                        setEditingProduct({...editingProduct, featured: e.target.checked})
                      }
                      className="h-4 w-4 accent-[#0B3B2E]"
                    />
                    <span>Show in Home Featured</span>
                  </label>
                </div>
              </div>

              {/* Unified Product Photos, Videos & Gallery */}
              <div className="rounded-md border border-[#0B3B2E]/15 bg-[#FAF8F4] p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#141A18]">
                      Product Photos &amp; Videos / Gallery *
                    </span>
                    <p className="text-[11px] text-[#55615C]">
                      Upload one or multiple photos &amp; product videos together. The first photo
                      automatically appears on store cards.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={multiFileRef}
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleMultiMediaUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={multiUploading}
                      onClick={() => multiFileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0B3B2E] px-3.5 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 cursor-pointer"
                    >
                      {multiUploading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Images className="h-3.5 w-3.5 text-[#D4A84B]" />
                          <span>Upload Photos / Videos</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          gallery: [
                            ...editingProduct.gallery,
                            {
                              src: '',
                              alt: editingProduct.name,
                              fallback: editingProduct.fallbackImage,
                            },
                          ],
                        })
                      }
                      className="rounded-md border border-[#0B3B2E]/20 bg-white px-3 py-2 text-xs font-semibold text-[#0B3B2E] hover:bg-[#F2EDE3] cursor-pointer"
                    >
                      + Paste Media URL
                    </button>
                  </div>
                </div>

                {multiUploadStatus && (
                  <p
                    className={`rounded border px-3 py-2 text-[11px] font-medium ${
                      multiUploadStatus.includes('Error') ||
                      multiUploadStatus.includes('HTML') ||
                      multiUploadStatus.includes('Failed')
                        ? 'border-red-200 bg-red-50 text-red-700'
                        : 'border-[#0B3B2E]/15 bg-white text-[#0B3B2E]'
                    }`}
                  >
                    {multiUploadStatus}
                  </p>
                )}

                {editingProduct.gallery.length === 0 ? (
                  <div className="rounded-md border border-dashed border-[#0B3B2E]/25 bg-white/70 p-6 text-center text-xs text-[#55615C]">
                    No photos or videos added yet. Click <strong>Upload Photos / Videos</strong> to
                    select multiple photos and product clips at once.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {editingProduct.gallery.map((media, idx) => {
                      const itemIsVideo = isVideoMedia(media.src, media.mediaType);
                      return (
                        <div
                          key={idx}
                          className="flex flex-col gap-2.5 rounded-md border border-[#0B3B2E]/15 bg-white p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-[#141A18]">
                                {itemIsVideo ? `Video #${idx + 1}` : `Photo #${idx + 1}`}
                              </span>
                              {itemIsVideo && (
                                <span className="inline-flex items-center gap-1 rounded bg-[#B8862D]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#8F651C]">
                                  <Film className="h-2.5 w-2.5" />
                                  Video
                                </span>
                              )}
                              {idx === 0 && !itemIsVideo && (
                                <span className="rounded bg-[#0B3B2E] px-1.5 py-0.5 text-[10px] font-semibold text-[#FAF8F4]">
                                  Cover
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {idx > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = [...editingProduct.gallery];
                                    const [picked] = next.splice(idx, 1);
                                    next.unshift(picked);
                                    const cover =
                                      next.find((g) => !isVideoMedia(g.src, g.mediaType)) || next[0];
                                    setEditingProduct({
                                      ...editingProduct,
                                      image: cover?.src || '',
                                      gallery: next,
                                    });
                                  }}
                                  className="text-[11px] font-semibold text-[#0B3B2E] hover:text-[#B8862D] cursor-pointer"
                                >
                                  Make #1
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  const next = editingProduct.gallery.filter((_, i) => i !== idx);
                                  const cover =
                                    next.find((g) => !isVideoMedia(g.src, g.mediaType)) || next[0];
                                  setEditingProduct({
                                    ...editingProduct,
                                    image: cover?.src || '',
                                    gallery: next,
                                  });
                                }}
                                className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="h-16 w-20 shrink-0 overflow-hidden rounded border border-[#0B3B2E]/15 bg-[#F2EDE3]">
                              {media.src ? (
                                itemIsVideo ? (
                                  <video
                                    src={media.src}
                                    muted
                                    playsInline
                                    preload="metadata"
                                    className="h-full w-full object-cover bg-black"
                                  />
                                ) : (
                                  <img
                                    src={media.src}
                                    alt={media.alt || editingProduct.name}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover"
                                  />
                                )
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-[#78847F]">
                                  Preview
                                </div>
                              )}
                            </div>
                            <input
                              type="text"
                              value={media.src}
                              onChange={(e) => {
                                const val = e.target.value;
                                const next = [...editingProduct.gallery];
                                next[idx] = {
                                  ...media,
                                  src: val,
                                  mediaType: isVideoMedia(val) ? 'video' : 'image',
                                };
                                const cover =
                                  next.find((g) => !isVideoMedia(g.src, g.mediaType)) || next[0];
                                setEditingProduct({
                                  ...editingProduct,
                                  image: cover?.src || val,
                                  gallery: next,
                                });
                              }}
                              placeholder="https://... photo or video link"
                              className="flex-1 min-w-0 rounded border border-[#0B3B2E]/20 bg-[#FAF8F4] px-2.5 py-2 text-xs text-[#141A18] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Short Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={editingProduct.shortDescription}
                    onChange={(e) =>
                      setEditingProduct({...editingProduct, shortDescription: e.target.value})
                    }
                    placeholder="Optional brief summary"
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Full Description (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({...editingProduct, description: e.target.value})
                    }
                    placeholder="Optional detailed notes"
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Variants Builder */}
              <div className="rounded-md border border-[#0B3B2E]/10 bg-[#FAF8F4] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#141A18]">
                    Pack Sizes / Variants
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        variants: [
                          ...editingProduct.variants,
                          {id: `var-${Date.now()}`, label: '', priceOffset: 0},
                        ],
                      })
                    }
                    className="text-xs font-semibold text-[#0B3B2E] hover:text-[#B8862D] cursor-pointer"
                  >
                    + Add Variant
                  </button>
                </div>
                {editingProduct.variants.map((variant, idx) => (
                  <div key={idx} className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={variant.label}
                      onChange={(e) => {
                        const next = [...editingProduct.variants];
                        next[idx] = {
                          ...variant,
                          label: e.target.value,
                          id: slugify(e.target.value) || variant.id,
                        };
                        setEditingProduct({...editingProduct, variants: next});
                      }}
                      placeholder="Option label (e.g. 50g Jar, Red Shade)"
                      className="flex-1 min-w-[160px] rounded border border-[#0B3B2E]/20 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      value={variant.priceOffset ?? 0}
                      onChange={(e) => {
                        const next = [...editingProduct.variants];
                        next[idx] = {...variant, priceOffset: Number(e.target.value)};
                        setEditingProduct({...editingProduct, variants: next});
                      }}
                      placeholder="+/- PKR"
                      className="w-28 rounded border border-[#0B3B2E]/20 bg-white px-2.5 py-1.5 text-xs font-sans tabular-nums"
                    />
                    {editingProduct.variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            variants: editingProduct.variants.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-xs text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Highlights & Specifications */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-md border border-[#0B3B2E]/10 bg-[#FAF8F4] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#141A18]">Key Highlights</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          highlights: [...editingProduct.highlights, ''],
                        })
                      }
                      className="text-xs font-semibold text-[#0B3B2E] cursor-pointer"
                    >
                      + Add Line
                    </button>
                  </div>
                  {editingProduct.highlights.map((hl, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={hl}
                        onChange={(e) => {
                          const next = [...editingProduct.highlights];
                          next[idx] = e.target.value;
                          setEditingProduct({...editingProduct, highlights: next});
                        }}
                        className="flex-1 rounded border border-[#0B3B2E]/20 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            highlights: editingProduct.highlights.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-xs text-red-600 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <div className="rounded-md border border-[#0B3B2E]/10 bg-[#FAF8F4] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#141A18]">Specifications</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          specifications: [...editingProduct.specifications, {label: '', value: ''}],
                        })
                      }
                      className="text-xs font-semibold text-[#0B3B2E] cursor-pointer"
                    >
                      + Add Row
                    </button>
                  </div>
                  {editingProduct.specifications.map((spec, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={spec.label}
                        placeholder="Label"
                        onChange={(e) => {
                          const next = [...editingProduct.specifications];
                          next[idx] = {...spec, label: e.target.value};
                          setEditingProduct({...editingProduct, specifications: next});
                        }}
                        className="w-1/2 rounded border border-[#0B3B2E]/20 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={spec.value}
                        placeholder="Value"
                        onChange={(e) => {
                          const next = [...editingProduct.specifications];
                          next[idx] = {...spec, value: e.target.value};
                          setEditingProduct({...editingProduct, specifications: next});
                        }}
                        className="w-1/2 rounded border border-[#0B3B2E]/20 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            specifications: editingProduct.specifications.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-xs text-red-600 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-md border border-[#0B3B2E]/20 px-4 py-2 text-xs font-semibold text-[#141A18] hover:bg-[#F2EDE3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded-md bg-[#0B3B2E] px-5 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 cursor-pointer"
                >
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          )}

          {/* Filter Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55615C]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter products by name or category..."
                className="w-full rounded-md border border-[#0B3B2E]/20 bg-white py-2 pl-9 pr-3 text-xs focus:border-[#0B3B2E] focus:outline-none"
              />
            </div>

            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded-md border border-[#0B3B2E]/20 bg-white px-3 py-2 text-xs font-semibold text-[#141A18] focus:border-[#0B3B2E] focus:outline-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              {mainCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Product List */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-3.5 rounded-lg border border-[#0B3B2E]/12 bg-white p-3.5"
              >
                {isVideoMedia(product.image) ? (
                  <video
                    src={product.image}
                    muted
                    playsInline
                    preload="metadata"
                    className="h-16 w-20 shrink-0 rounded object-cover bg-black"
                  />
                ) : (
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (product.fallbackImage && e.currentTarget.src !== product.fallbackImage) {
                        e.currentTarget.src = product.fallbackImage;
                      }
                    }}
                    className="h-16 w-20 shrink-0 rounded object-cover bg-[#F2EDE3]"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B8862D] truncate">
                      {product.subcategoryLabel
                        ? `${product.categoryLabel} · ${product.subcategoryLabel}`
                        : product.categoryLabel}
                    </span>
                    {product.featured && <Star className="h-3 w-3 shrink-0 fill-[#D4A84B] text-[#D4A84B]" />}
                  </div>
                  <p className="text-sm font-semibold text-[#141A18] truncate">{product.name}</p>
                  <p className="text-xs font-sans font-bold tabular-nums text-[#0B3B2E]">
                    {formatPKR(product.price)}{' '}
                    <span className="font-normal text-[#55615C]">· {product.stockStatus}</span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      openProductEditor(product);
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    title="Edit Product"
                    aria-label={`Edit ${product.name}`}
                    className="rounded-md border border-[#0B3B2E]/20 p-2 text-[#0B3B2E] hover:bg-[#F2EDE3] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={duplicatingId === product.id}
                    onClick={() => handleDuplicateProduct(product)}
                    title="Duplicate Product"
                    aria-label={`Duplicate ${product.name}`}
                    className="rounded-md border border-[#B8862D]/40 p-2 text-[#8F651C] hover:bg-[#F2EDE3] disabled:opacity-50 cursor-pointer"
                  >
                    {duplicatingId === product.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {confirmDeleteProd === product.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={savingProduct}
                        onClick={() => handleDeleteProduct(product.id)}
                        className="rounded bg-red-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-red-700 cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteProd(null)}
                        aria-label="Cancel delete"
                        className="rounded border border-[#0B3B2E]/20 p-1.5 text-[#55615C] hover:bg-[#F2EDE3] cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteProd(product.id)}
                      title="Delete Product"
                      aria-label={`Delete ${product.name}`}
                      className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {subTab === 'categories' && (
        <div className="space-y-5">
          {catNotice && (
            <div className="rounded-md border border-[#0B3B2E]/20 bg-[#F2EDE3] px-4 py-2.5 text-xs font-medium text-[#0B3B2E]">
              {catNotice}
            </div>
          )}

          {editingCategory && (
            <form
              onSubmit={handleSaveCategory}
              className="rounded-lg border border-[#0B3B2E]/20 bg-white p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#0B3B2E]/10 pb-3">
                <h3 className="text-base font-bold text-[#141A18]">
                  {editingCategory.id
                    ? `Edit ${editingCategory.parentId ? 'Subcategory' : 'Category'}: ${editingCategory.label}`
                    : editingCategory.parentId
                      ? 'Add Subcategory'
                      : 'Add Main Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="rounded p-1 text-[#55615C] hover:bg-[#F2EDE3] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Parent Category (Optional)
                  </label>
                  <select
                    value={editingCategory.parentId || ''}
                    onChange={(e) =>
                      setEditingCategory({...editingCategory, parentId: e.target.value})
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  >
                    <option value="">None (Main Category)</option>
                    {mainCategories
                      .filter((mc) => mc.id !== editingCategory.id)
                      .map((mc) => (
                        <option key={mc.id} value={mc.id}>
                          {mc.label}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    {editingCategory.parentId ? 'Subcategory Name *' : 'Category Label *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCategory.label}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        label: e.target.value,
                        id: editingCategory.id || slugify(e.target.value),
                      })
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    ID / Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCategory.id}
                    onChange={(e) =>
                      setEditingCategory({...editingCategory, id: slugify(e.target.value)})
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editingCategory.sortOrder ?? 1}
                    onChange={(e) =>
                      setEditingCategory({...editingCategory, sortOrder: Number(e.target.value)})
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-sans tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141A18] mb-1">
                  {editingCategory.parentId ? 'Summary (Optional)' : 'Summary *'}
                </label>
                <input
                  type="text"
                  required={!editingCategory.parentId}
                  value={editingCategory.summary}
                  onChange={(e) =>
                    setEditingCategory({...editingCategory, summary: e.target.value})
                  }
                  placeholder="Short description shown on category page"
                  className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>

              <ImageUploaderField
                label={editingCategory.parentId ? 'Subcategory Image (Optional)' : 'Category Image *'}
                value={editingCategory.image}
                onChange={(url) => setEditingCategory({...editingCategory, image: url})}
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="rounded-md border border-[#0B3B2E]/20 px-4 py-2 text-xs font-semibold text-[#141A18] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="rounded-md bg-[#0B3B2E] px-5 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 cursor-pointer"
                >
                  {savingCategory ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {mainCategories.map((cat) => {
              const childSubs = subcategories.filter((s) => s.parentId === cat.id);
              return (
                <div
                  key={cat.id}
                  className="rounded-lg border border-[#0B3B2E]/15 bg-white p-4 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={cat.image}
                      alt={cat.label}
                      referrerPolicy="no-referrer"
                      className="h-14 w-16 shrink-0 rounded object-cover bg-[#F2EDE3]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#141A18] truncate">{cat.label}</p>
                      <p className="text-[11px] text-[#55615C] line-clamp-1">{cat.summary}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategory({
                            ...EMPTY_CATEGORY,
                            parentId: cat.id,
                            sortOrder: childSubs.length + 1,
                          });
                          setCatNotice('');
                          window.scrollTo({top: 0, behavior: 'smooth'});
                        }}
                        className="inline-flex items-center gap-1 rounded border border-[#B8862D]/45 bg-[#FAF8F4] px-2 py-1 text-[11px] font-semibold text-[#8F651C] hover:bg-[#F2EDE3] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Subcategory</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategory(cat);
                          window.scrollTo({top: 0, behavior: 'smooth'});
                        }}
                        className="rounded border border-[#0B3B2E]/20 p-1.5 text-[#0B3B2E] hover:bg-[#F2EDE3] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      {confirmDeleteCat === cat.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="rounded bg-red-600 px-2 py-1 text-[11px] font-semibold text-white cursor-pointer"
                        >
                          Delete?
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCat(cat.id)}
                          className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Child Subcategories */}
                  {childSubs.length > 0 && (
                    <div className="border-t border-[#0B3B2E]/10 pt-2.5 pl-3 space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#55615C]">
                        Subcategories ({childSubs.length})
                      </p>
                      <div className="space-y-1.5">
                        {childSubs.map((sub) => (
                          <div
                            key={sub.id}
                            className="flex items-center justify-between gap-2 rounded border border-[#0B3B2E]/10 bg-[#FAF8F4] px-2.5 py-1.5"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#141A18] truncate">
                                {sub.label}
                              </p>
                              {sub.summary && (
                                <p className="text-[10px] text-[#55615C] truncate">{sub.summary}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategory(sub);
                                  window.scrollTo({top: 0, behavior: 'smooth'});
                                }}
                                className="rounded border border-[#0B3B2E]/20 bg-white p-1 text-[#0B3B2E] hover:bg-[#F2EDE3] cursor-pointer"
                              >
                                <Edit3 className="h-3 w-3" />
                              </button>
                              {confirmDeleteCat === sub.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCategory(sub.id)}
                                  className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white cursor-pointer"
                                >
                                  Delete?
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCat(sub.id)}
                                  className="rounded border border-red-200 bg-white p-1 text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
