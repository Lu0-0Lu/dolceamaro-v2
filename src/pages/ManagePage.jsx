import { useCallback, useMemo, useState } from 'react';
import { useProducts } from '@/hooks/useProducts';
import {
    createProduct,
    deleteProduct,
    updateProduct,
} from '@/services/productService';
import { ProductForm } from '@/components/ProductForm';
import { Spinner } from '@/components/Spinner';
import { CATEGORY_LIST, formatPrice } from '@/utils/catalogHelpers';

export const ManagePage = () => {
    const { products, setProducts, loading, error, refetch } = useProducts();

    const [editingProduct, setEditingProduct] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [saving, setSaving] = useState(false);
    const [statusBanner, setStatusBanner] = useState(null);

    const visibleProducts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return products.filter((item) => {
            const matchesCategory =
                filterCategory === 'All' || item.category === filterCategory;
            const matchesQuery =
                !query ||
                item.name.toLowerCase().includes(query) ||
                item.category.toLowerCase().includes(query);
            return matchesCategory && matchesQuery;
        });
    }, [products, searchQuery, filterCategory]);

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
                setStatusBanner({ type: 'success', text: `Updated "${updated.name}".` });
            } else {
                const created = await createProduct(payload);
                setProducts((prev) => [created, ...prev]);
                setStatusBanner({ type: 'success', text: `Added "${created.name}".` });
            }
            return true;
        } catch (err) {
            setStatusBanner({ type: 'error', text: `Save failed: ${err.message}` });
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
            const previousProducts = products;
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
                // Rollback if the API call fails
                setProducts(previousProducts);
                setStatusBanner({
                    type: 'error',
                    text: `Delete failed (restored): ${err.message}`,
                });
            }
        },
        [products, editingProduct, setProducts]
    );

    if (loading) {
        return <Spinner label="Loading Menu Manager…" />;
    }

    if (error) {
        return (
            <section className="mx-auto max-w-[700px] px-6 py-20 text-center">
                <h1 className="text-2xl font-bold text-espresso-brown dark:text-milk">
                    Couldn&apos;t Load Menu Manager
                </h1>
                <p className="mt-2 text-sm text-cocoa-taupe dark:text-roast-muted">
                    {error}
                </p>
                <button
                    type="button"
                    onClick={refetch}
                    className="mt-6 cursor-pointer rounded-lg bg-espresso-brown px-5 py-2.5 text-sm font-bold text-milk hover:bg-dusty-rose dark:bg-blush-oat dark:text-espresso-brown"
                >
                    Retry
                </button>
            </section>
        );
    }

    return (
        <section className="mx-auto max-w-[1200px] px-6 py-10">
            <div className="mb-7 border-b-2 border-blush-oat pb-4 dark:border-roast-border">
                <h1 className="text-[1.75rem] font-bold text-espresso-brown dark:text-milk">
                    Manage Menu
                </h1>
                <p className="text-sm text-cocoa-taupe dark:text-roast-muted">
                    Create, edit, or remove Dolceamaro Caffè items in real time.
                </p>
            </div>

            {statusBanner && (
                <div
                    role="status"
                    className={`mb-6 rounded-lg border px-4 py-3 text-sm font-medium ${
                        statusBanner.type === 'error'
                            ? 'border-red-400 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300'
                            : 'border-dusty-rose/40 bg-blush-oat/40 text-espresso-brown dark:border-roast-border dark:bg-roast-surface dark:text-milk'
                    }`}
                >
                    {statusBanner.text}
                </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                    <ProductForm
                        editingProduct={editingProduct}
                        onSave={handleSave}
                        onCancelEdit={() => setEditingProduct(null)}
                        saving={saving}
                    />
                </div>

                <div className="lg:col-span-8">
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search menu items…"
                            className="flex-1 rounded-lg border border-blush-oat bg-white px-3 py-2 text-sm text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-surface dark:text-milk"
                        />
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="rounded-lg border border-blush-oat bg-white px-3 py-2 text-sm text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-surface dark:text-milk"
                        >
                            <option value="All">All Categories ({products.length})</option>
                            {CATEGORY_LIST.map(({ name }) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-blush-oat bg-white dark:border-roast-border dark:bg-roast-surface">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-blush-oat bg-milk text-xs uppercase text-cocoa-taupe dark:border-roast-border dark:bg-roast-bg dark:text-roast-muted">
                                <tr>
                                    <th className="px-4 py-3">Item</th>
                                    <th className="px-4 py-3">Category</th>
                                    <th className="px-4 py-3">Price</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-blush-oat dark:divide-roast-border">
                                {visibleProducts.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="hover:bg-milk/60 dark:hover:bg-roast-bg/50"
                                    >
                                        <td className="px-4 py-3 font-semibold text-espresso-brown dark:text-milk">
                                            {product.name}
                                        </td>
                                        <td className="px-4 py-3 text-cocoa-taupe dark:text-roast-muted">
                                            {product.category}
                                        </td>
                                        <td className="px-4 py-3 font-bold text-espresso-brown dark:text-milk">
                                            {formatPrice(product.price)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(product)}
                                                    className="cursor-pointer rounded-md border border-blush-oat px-2.5 py-1 text-xs font-semibold text-espresso-brown hover:bg-blush-oat dark:border-roast-border dark:text-milk dark:hover:bg-roast-bg"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(product)}
                                                    className="cursor-pointer rounded-md border border-red-300 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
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
                                            className="px-4 py-8 text-center text-cocoa-taupe dark:text-roast-muted"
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
    );
};