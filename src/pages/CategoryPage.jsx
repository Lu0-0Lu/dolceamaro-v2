import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { Spinner } from '@/components/Spinner';
import { CATEGORY_MAP } from '@/utils/catalogHelpers';

export const CategoryPage = () => {
    const { category } = useParams();
    const [sortBy, setSortBy] = useState('default');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const { products, loading, error, refetch } = useProducts();

    const categoryName = CATEGORY_MAP[category];

    if (!categoryName) {
        return (
            <section className="mx-auto max-w-[1200px] px-6 py-16 text-center">
                <h1 className="text-3xl font-bold text-espresso-brown dark:text-milk">
                    Category Not Found
                </h1>
                <p className="mt-2 text-cocoa-taupe dark:text-roast-muted">
                    We couldn&apos;t find a menu section matching &ldquo;{category}&rdquo;.
                </p>
                <Link
                    to="/"
                    className="mt-6 inline-block rounded-lg bg-espresso-brown px-5 py-2.5 text-sm font-semibold text-milk no-underline transition-colors hover:bg-dusty-rose dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                >
                    &larr; Back to All Menu
                </Link>
            </section>
        );
    }

    if (loading) {
        return <Spinner label={`Loading ${categoryName}...`} />;
    }

    if (error) {
        return (
            <section className="mx-auto max-w-[700px] px-6 py-20 text-center">
                <h1 className="text-2xl font-bold text-espresso-brown dark:text-milk">
                    Couldn&apos;t Load {categoryName}
                </h1>
                <p className="mt-2 text-sm text-cocoa-taupe dark:text-roast-muted">
                    {error}
                </p>
                <button
                    type="button"
                    onClick={refetch}
                    className="mt-6 cursor-pointer rounded-lg bg-espresso-brown px-5 py-2.5 text-sm font-bold text-milk transition-colors hover:bg-dusty-rose dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                >
                    Retry
                </button>
            </section>
        );
    }

    const filteredProducts = products.filter(
        (item) => item.category === categoryName
    );

    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        return 0; // Default order (featured)
    });

    return (
        <section className="mx-auto max-w-[1200px] px-6 py-10">
            <div className="mb-5">
                <Link
                    to="/"
                    className="inline-block rounded-lg border border-cocoa-taupe bg-transparent px-4 py-1.5 text-sm font-semibold text-espresso-brown no-underline transition-colors hover:bg-espresso-brown hover:text-milk dark:border-roast-border dark:text-milk dark:hover:bg-roast-surface"
                >
                    &larr; Back to All Menu
                </Link>
            </div>

            <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b-2 border-blush-oat pb-4 dark:border-roast-border">
                <div>
                    <h1 className="text-[1.75rem] font-bold text-espresso-brown dark:text-milk">
                        {categoryName}
                    </h1>
                    <p className="text-sm text-cocoa-taupe dark:text-roast-muted">
                        Showing {sortedProducts.length} handcrafted items
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <label
                        htmlFor="category-sort"
                        className="text-sm font-semibold text-cocoa-taupe dark:text-roast-muted"
                    >
                        Sort by:
                    </label>
                    <select
                        id="category-sort"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="rounded-lg border border-blush-oat bg-white px-3 py-1.5 text-sm text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-surface dark:text-milk"
                    >
                        <option value="default">Featured Order</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="name-asc">Name: A &ndash; Z</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {sortedProducts.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        onOpenModal={setSelectedProduct}
                    />
                ))}
            </div>

            <ProductModal
                product={selectedProduct}
                allProducts={products}
                onSelectProduct={setSelectedProduct}
                onClose={() => setSelectedProduct(null)}
            />
        </section>
    );
};