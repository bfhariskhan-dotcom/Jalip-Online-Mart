import {Copy, Edit3, Images, Loader2, Plus, Search, Star, Trash2, X} from 'lucide-react';
import {ChangeEvent, FormEvent, useRef, useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {CategoryMeta, formatPKR, Product} from '../../data/products';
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
    saveCategory,
    deleteCategory,
    uploadImageToImgBB,
  } = useStore();

  const [subTab, setSubTab] = useState<'products' | 'categories'>('products');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const realCategories = categories.filter((c) => c.id !== 'all');

  // Product Editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [multiUploadStatus, setMultiUploadStatus] = useState('');
  const [multiUploading, setMultiUploading] = useState(false);
  const multiFileRef = useRef<HTMLInputElement | null>(null);
  const [prodNotice, setProdNotice] = useState('');
  const [confirmDeleteProd, setConfirmDeleteProd] = useState<string | null>(null);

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

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.trim() || !editingProduct.image.trim()) {
      setProdNotice('Product Name and Primary Image URL are required.');
      return;
    }

    setSavingProduct(true);
    setProdNotice('');
    try {
      const catObj = realCategories.find((c) => c.id === editingProduct.category);
      const nextSlug = editingProduct.slug.trim() || slugify(editingProduct.name);
      const extraGallery = (editingProduct.gallery || [])
        .slice(1)
        .filter((g) => g.src.trim())
        .map((g) => ({
          src: g.src.trim(),
          alt: g.alt?.trim() || editingProduct.name.trim(),
          fallback: g.fallback || editingProduct.fallbackImage || editingProduct.image.trim(),
        }));
      const cleanGallery = [
        {
          src: editingProduct.image.trim(),
          alt: editingProduct.name.trim(),
          fallback: editingProduct.fallbackImage || editingProduct.image.trim(),
        },
        ...extraGallery,
      ];

      await saveProduct({
        ...editingProduct,
        slug: nextSlug,
        categoryLabel: catObj?.label || editingProduct.categoryLabel,
        fallbackImage: editingProduct.fallbackImage || editingProduct.image.trim(),
        gallery: cleanGallery,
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

  const handleMultiImgBBUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || !editingProduct) return;

    const files = Array.from(fileList).filter(
      (f) => f.type.startsWith('image/') && f.size <= 20 * 1024 * 1024,
    );
    if (files.length === 0) {
      setMultiUploadStatus('Please select valid image files under 20 MB each.');
      return;
    }

    setMultiUploading(true);
    setMultiUploadStatus(`Uploading 1 of ${files.length} images to ImgBB...`);

    const uploadedUrls: string[] = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      setMultiUploadStatus(`Uploading ${i + 1} of ${files.length} images to ImgBB...`);
      try {
        const url = await uploadImageToImgBB(files[i]);
        uploadedUrls.push(url);
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Failed ${files[i].name}`);
      }
    }

    if (uploadedUrls.length > 0) {
      setEditingProduct((prev) => {
        if (!prev) return prev;
        let nextPrimary = prev.image.trim();
        const remainingUrls = [...uploadedUrls];
        if (!nextPrimary) {
          nextPrimary = remainingUrls.shift() || '';
        }

        const existingExtras = prev.gallery
          .slice(1)
          .filter((g) => g.src.trim() && g.src.trim() !== nextPrimary);

        const nextPrimaryEntry = {
          src: nextPrimary,
          alt: prev.name || 'Product photo',
          fallback: prev.fallbackImage || nextPrimary,
        };

        const appendedEntries = remainingUrls.map((url) => ({
          src: url,
          alt: prev.name || 'Product gallery photo',
          fallback: prev.fallbackImage || nextPrimary,
        }));

        return {
          ...prev,
          image: nextPrimary,
          fallbackImage: prev.fallbackImage || nextPrimary,
          gallery: [nextPrimaryEntry, ...existingExtras, ...appendedEntries],
        };
      });
    }

    if (errors.length > 0) {
      setMultiUploadStatus(
        `Uploaded ${uploadedUrls.length}/${files.length}. Error: ${errors[0]}`,
      );
    } else {
      setMultiUploadStatus(
        `Successfully uploaded ${uploadedUrls.length} ${uploadedUrls.length === 1 ? 'photo' : 'photos'} to ImgBB.`,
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
    if (!editingCategory.label.trim() || !editingCategory.image.trim()) {
      setCatNotice('Category Label and Image are required.');
      return;
    }

    setSavingCategory(true);
    setCatNotice('');
    try {
      const catId = editingCategory.id.trim() || slugify(editingCategory.label);
      await saveCategory({
        ...editingCategory,
        id: catId,
        fallbackImage: editingCategory.fallbackImage || editingCategory.image.trim(),
      });
      setEditingCategory(null);
      setCatNotice('Category saved to Firestore.');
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
          <button
            type="button"
            onClick={() => {
              const first = realCategories[0];
              setEditingProduct(
                EMPTY_PRODUCT(first?.id || 'beauty-creams', first?.label || 'Beauty & Creams'),
              );
              setProdNotice('');
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#B8862D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a37523] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Product</span>
          </button>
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
                    Category *
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => {
                      const found = realCategories.find((c) => c.id === e.target.value);
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value,
                        categoryLabel: found?.label || e.target.value,
                      });
                    }}
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  >
                    {realCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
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

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <ImageUploaderField
                  label="Primary Product Image *"
                  value={editingProduct.image}
                  onChange={(url) => setEditingProduct({...editingProduct, image: url})}
                />
                <ImageUploaderField
                  label="Fallback Image (Optional)"
                  value={editingProduct.fallbackImage}
                  onChange={(url) => setEditingProduct({...editingProduct, fallbackImage: url})}
                />
              </div>

              {/* Extra Gallery Photos & Multi-Upload */}
              <div className="rounded-md border border-[#0B3B2E]/10 bg-[#FAF8F4] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#141A18]">
                      Product Gallery &amp; Multi-Image Upload (ImgBB)
                    </span>
                    <p className="text-[11px] text-[#55615C]">
                      Select multiple photos at once to upload directly to ImgBB and add to this
                      product’s gallery.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={multiFileRef}
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleMultiImgBBUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={multiUploading}
                      onClick={() => multiFileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0B3B2E] px-3 py-1.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 cursor-pointer"
                    >
                      {multiUploading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Images className="h-3.5 w-3.5 text-[#D4A84B]" />
                          <span>Upload Multiple Images (ImgBB)</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const base =
                          editingProduct.gallery.length > 0
                            ? editingProduct.gallery
                            : [
                                {
                                  src: editingProduct.image,
                                  alt: editingProduct.name,
                                  fallback: editingProduct.fallbackImage,
                                },
                              ];
                        setEditingProduct({
                          ...editingProduct,
                          gallery: [
                            ...base,
                            {
                              src: '',
                              alt: editingProduct.name,
                              fallback: editingProduct.fallbackImage,
                            },
                          ],
                        });
                      }}
                      className="rounded-md border border-[#0B3B2E]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3B2E] hover:bg-[#F2EDE3] cursor-pointer"
                    >
                      + Add Photo Slot
                    </button>
                  </div>
                </div>

                {multiUploadStatus && (
                  <p className="rounded border border-[#0B3B2E]/15 bg-white px-3 py-1.5 text-[11px] font-medium text-[#0B3B2E]">
                    {multiUploadStatus}
                  </p>
                )}

                {editingProduct.gallery.slice(1).map((media, extraIdx) => {
                  const realIdx = extraIdx + 1;
                  return (
                    <div
                      key={realIdx}
                      className="rounded border border-[#0B3B2E]/10 bg-white p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#55615C]">
                          Gallery Photo #{extraIdx + 2}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct({
                              ...editingProduct,
                              gallery: editingProduct.gallery.filter((_, i) => i !== realIdx),
                            })
                          }
                          className="text-xs text-red-600 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <ImageUploaderField
                        label="Gallery Image URL or ImgBB Upload"
                        value={media.src}
                        onChange={(url) => {
                          const next = [...editingProduct.gallery];
                          next[realIdx] = {...media, src: url};
                          setEditingProduct({...editingProduct, gallery: next});
                        }}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Short Description *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={editingProduct.shortDescription}
                    onChange={(e) =>
                      setEditingProduct({...editingProduct, shortDescription: e.target.value})
                    }
                    className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Full Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({...editingProduct, description: e.target.value})
                    }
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
              {realCategories.map((c) => (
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
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B8862D]">
                      {product.categoryLabel}
                    </span>
                    {product.featured && <Star className="h-3 w-3 fill-[#D4A84B] text-[#D4A84B]" />}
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
                      setEditingProduct(product);
                      setMultiUploadStatus('');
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
                  {editingCategory.id ? `Edit Category: ${editingCategory.label}` : 'Add Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="rounded p-1 text-[#55615C] hover:bg-[#F2EDE3] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#141A18] mb-1">
                    Category Label *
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
                    Category ID / Slug *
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
                <label className="block text-xs font-semibold text-[#141A18] mb-1">Summary *</label>
                <input
                  type="text"
                  required
                  value={editingCategory.summary}
                  onChange={(e) =>
                    setEditingCategory({...editingCategory, summary: e.target.value})
                  }
                  className="w-full rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs"
                />
              </div>

              <ImageUploaderField
                label="Category Image *"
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {realCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center gap-3 rounded-lg border border-[#0B3B2E]/12 bg-white p-3.5"
              >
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
                    onClick={() => setEditingCategory(cat)}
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
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
