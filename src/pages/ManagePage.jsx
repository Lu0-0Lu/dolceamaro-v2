import { useCallback, useMemo, useState } from 'react';
import { useProducts } from '@/hooks/useProducts';
import {
    createProduct,
    deleteProduct,
    updateProduct,
} from '@/services/productService';
import { ProductForm } from '@/components/ProductForm';
import { Price } from '@/components/Price';
import { Spinner } from '@/components/Spinner';
import { getDynamicCategories } from '@/utils/catalogHelpers';

export const ManagePage = () => {
    const { products, setProducts, loading, error, refetch } = useProducts();

    const [editingProduct, setEditingProduct] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [saving, setSaving] = useState(false);
    const [statusBanner, setStatusBanner] = useState(null);

    const categoryList = useMemo(
        () => getDynamicCategories(products),
        [products]
    );

    // Fall back to 'All' if the selected custom category no longer has any items
    const effectiveFilter =
        filterCategory === 'All' ||
        categoryList.some((cat) => cat.name === filterCategory)
            ? filterCategory
            : 'All';

    const visibleProducts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return products.filter((item) => {
            const matchesCategory =
                effectiveFilter === 'All' || item.category === effectiveFilter;
            const matchesQuery =
                !query ||
                item.name.toLowerCase().includes(query) ||
                item.category.toLowerCase().includes(query);
            return matchesCategory && matchesQuery;
        });
    }, [products, searchQuery, effectiveFilter]);

    const handleSave = async (payload) => {
        setSaving(true);
        setStatusBanner(null);

        try {
            if (editingProduct) {
                const updated = await updateProduct(editingProduct.id, payload);
                setProducts((prev) =>
                    prev.map((item) => (item.id === updated.id ? updated : item))
                );
                setEditingProduct(null);
                setStatusBanner({
                    type: 'success',
                    text: `Updated "${updated.name}".`,
                });
            } else {
                const created = await createProduct(payload);
                setProducts((prev) => [created, ...prev]);
                setStatusBanner({
                    type: 'success',
                    text: `Added "${created.name}".`,
                });
            }
            return true;
        } catch (err) {
            setStatusBanner({
                type: 'error',
                text: `Save failed: ${err.message}`,
            });
            return false;
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = useCallback((product) => {
        setEditingProduct(product);
        setStatusBanner(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const handleDelete = useCallback(
        async (product) => {
            const originalIndex = products.findIndex(
                (item) => item.id === product.id
            );
            setStatusBanner(null);

            // Optimistic UI removal
            setProducts((prev) => prev.filter((item) => item.id !== product.id));
            if (editingProduct?.id === product.id) {
                setEditingProduct(null);
            }

            try {
                await deleteProduct(product.id);
                setStatusBanner({
                    type: 'success',
                    text: `Deleted "${product.name}".`,
                });
            } catch (err) {
                // Re-insert only this row so concurrent edits/deletes aren't clobbered
                setProducts((prev) => {
                    if (prev.some((item) => item.id === product.id)) return prev;
                    const next = [...prev];
                    const insertAt =
                        originalIndex >= 0
                            ? Math.min(originalIndex, next.length)
                            : next.length;
                    next.splice(insertAt, 0, product);
                    return next;
                });
                setStatusBanner({
                    type: 'error',
                    text: `Delete failed (restored): ${err.message}`,
                });
            }
        },
        [products, editingProduct, setProducts]
    );

    if (loading) {
        return (
            <div className="bg-cafe-ambient min-h-[calc(100vh-80px)]">
                <Spinner label="Loading Menu Manager…" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-cafe-ambient min-h-[calc(100vh-80px)] px-6 py-20">
                <section className="mx-auto max-w-[700px] text-center">
                    <h1 className="font-serif-brand text-3xl font-bold italic text-espresso-brown dark:text-milk">
                        Couldn&apos;t Load Menu Manager
                    </h1>
                    <p className="mt-2 text-sm text-cocoa-taupe dark:text-roast-muted">
                        {error}
                    </p>
                    <button
                        type="button"
                        onClick={refetch}
                        className="mt-6 cursor-pointer rounded-full bg-espresso-brown px-7 py-2.5 text-sm font-bold text-milk transition-all hover:bg-dusty-rose active:scale-95 dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                    >
                        Retry
                    </button>
                </section>
            </div>
        );
    }

    return (
        <div className="bg-cafe-ambient min-h-[calc(100vh-80px)]">
            <section className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-10">
                <div className="mb-7 border-b border-blush-oat pb-5 dark:border-roast-border">
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-dusty-rose">
                        Staff Dashboard
                    </span>
                    <h1 className="font-serif-brand mt-1 text-3xl font-bold italic text-espresso-brown sm:text-4xl dark:text-milk">
                        Manage Menu
                    </h1>
                    <p className="mt-1 text-sm text-cocoa-taupe dark:text-roast-muted">
                        Create, edit, or remove Dolceamaro Caffè items in real time.
                    </p>
                </div>

                {statusBanner && (
                    <div
                        role="status"
                        className={`animate-panel-slide mb-6 rounded-2xl border px-5 py-3.5 text-sm font-medium ${
                            statusBanner.type === 'error'
                                ? 'border-red-400 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300'
                                : 'border-dusty-rose/40 bg-white/85 text-espresso-brown backdrop-blur-xs dark:border-roast-border dark:bg-roast-surface/85 dark:text-milk'
                        }`}
                    >
                        {statusBanner.text}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                        <ProductForm
                            editingProduct={editingProduct}
                            categories={categoryList}
                            onSave={handleSave}
                            onCancelEdit={() => setEditingProduct(null)}
                            saving={saving}
                        />
                    </div>

                    <div className="lg:col-span-8">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <input
                                type="search"
                                id="manage-search"
                                name="manageSearch"
                                autoComplete="off"
                                aria-label="Search menu items"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search menu items…"
                                className="min-w-[200px] flex-1 rounded-full border border-blush-oat bg-white/90 px-4 py-2.5 text-sm text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-surface/90 dark:text-milk"
                            />
                            <select
                                id="manage-category-filter"
                                name="manageCategoryFilter"
                                aria-label="Filter menu items by category"
                                value={effectiveFilter}
                                onChange={(e) => setFilterCategory(e.target.value)}
                                className="cursor-pointer rounded-full border border-blush-oat bg-white/90 px-4 py-2.5 text-sm text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-surface/90 dark:text-milk"
                            >
                                <option value="All">
                                    All Categories ({products.length})
                                </option>
                                {categoryList.map(({ name }) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="overflow-x-auto rounded-2xl border border-blush-oat bg-white/85 backdrop-blur-xs dark:border-roast-border dark:bg-roast-surface/85">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-blush-oat bg-milk/80 text-xs uppercase tracking-wider text-cocoa-taupe dark:border-roast-border dark:bg-roast-bg/80 dark:text-roast-muted">
                                    <tr>
                                        <th className="px-4 py-3.5">Item</th>
                                        <th className="px-4 py-3.5">Category</th>
                                        <th className="px-4 py-3.5">Price</th>
                                        <th className="px-4 py-3.5 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-blush-oat/80 dark:divide-roast-border/80">
                                    {visibleProducts.map((product) => (
                                        <tr
                                            key={product.id}
                                            className="transition-colors hover:bg-milk/50 dark:hover:bg-roast-bg/45"
                                        >
                                            <td className="px-4 py-3.5 font-semibold text-espresso-brown dark:text-milk">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span>{product.name}</span>
                                                    {product.featured && (
                                                        <span className="rounded-full bg-dusty-rose/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-dusty-rose">
                                                            Featured
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-cocoa-taupe dark:text-roast-muted">
                                                {product.category}
                                            </td>
                                            <td className="px-4 py-3.5 font-bold text-espresso-brown dark:text-milk">
                                                <Price amount={product.price} />
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="inline-flex gap-2">
                                                    <button
                                                        type="button"
                                                        aria-label={`Edit ${product.name}`}
                                                        onClick={() => handleEdit(product)}
                                                        className="cursor-pointer rounded-full border border-blush-oat px-3 py-1 text-xs font-semibold text-espresso-brown transition-colors hover:bg-blush-oat active:scale-95 dark:border-roast-border dark:text-milk dark:hover:bg-roast-bg"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        aria-label={`Delete ${product.name}`}
                                                        onClick={() => handleDelete(product)}
                                                        className="cursor-pointer rounded-full border border-red-300 px-3 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 active:scale-95 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {visibleProducts.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="px-4 py-10 text-center text-cocoa-taupe dark:text-roast-muted"
                                            >
                                                No menu items match your filter.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};