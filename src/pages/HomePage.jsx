import catalogData from '@/data/products.json';
import { HeroSlideshow } from '@/components/HeroSlideshow';
import { CategoryRow } from '@/components/CategoryRow';
import { CATEGORY_LIST } from '@/utils/catalogHelpers';

export const HomePage = () => {
    const products = catalogData.products;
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
                        />
                    );
                })}
            </div>
        </div>
    );
};