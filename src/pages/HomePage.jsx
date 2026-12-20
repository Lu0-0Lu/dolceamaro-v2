import { useState } from 'react';
import { ProductModal } from '@/components/ProductModal';
import { useProducts } from '@/hooks/useProducts';
import { HeroSlideshow } from '@/components/HeroSlideshow';
import { CategoryRow } from '@/components/CategoryRow';
import { Spinner } from '@/components/Spinner';
import { CATEGORY_LIST } from '@/utils/catalogHelpers';

export const HomePage = () => {
    const { products, loading, error, refetch } = useProducts();
    const [selectedProduct, setSelectedProduct] = useState(null);

    if (loading) {
        return <Spinner label="Brewing the Dolceamaro menu..." />;
    }

    if (error) {
        return (
            <section className="mx-auto max-w-[700px] px-6 py-20 text-center">
                <h1 className="text-2xl font-bold text-espresso-brown dark:text-milk">
                    Couldn&apos;t Load Menu
                </h1>
                <p className="mt-2 text-sm text-cocoa-taupe dark:text-roast-muted">
                    {error} &mdash; make sure the API server is running (`npm start`).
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

    const featuredSlides = products.filter((item) => item.featured);

    return (
        <div>
            <HeroSlideshow slides={featuredSlides} />

            <div className="mx-auto max-w-[1200px] px-6 py-10">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-[1.65rem] font-bold text-espresso-brown dark:text-milk">
                        Our Artisanal Menu
                    </h2>
                    <span className="text-sm text-cocoa-taupe dark:text-roast-muted">
                        Showing {products.length} handcrafted items
                    </span>
                </div>

                {CATEGORY_LIST.map(({ slug, name }) => {
                    const categoryProducts = products.filter(
                        (item) => item.category === name
                    );

                    return (
                        <CategoryRow
                            key={slug}
                            title={name}
                            slug={slug}
                            products={categoryProducts}
                            onOpenModal={setSelectedProduct}
                        />
                    );
                })}
            </div>

            <ProductModal
                product={selectedProduct}
                allProducts={products}
                onSelectProduct={setSelectedProduct}
                onClose={() => setSelectedProduct(null)}
            />
        </div>
    );
};