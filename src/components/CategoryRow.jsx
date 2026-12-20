import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '@/components/ProductCard';

export const CategoryRow = ({ title, slug, products, onOpenModal }) => {
    const trackRef = useRef(null);

    const handleScroll = (direction) => {
        if (!trackRef.current) return;
        const scrollAmount = trackRef.current.clientWidth * 0.85;
        trackRef.current.scrollBy({
            left: direction * scrollAmount,
            behavior: 'smooth',
        });
    };

    if (products.length === 0) return null;

return (
        <section className="mb-12 last:mb-0">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-blush-oat pb-2.5 dark:border-roast-border">
                <div className="flex items-baseline gap-3">
                    <h3 className="text-[1.35rem] font-bold text-espresso-brown dark:text-milk">
                        {title}
                    </h3>
                    <span className="text-sm font-semibold text-cocoa-taupe dark:text-roast-muted">
                        {products.length} items
                    </span>
                </div>

                <Link
                    to={`/category/${slug}`}
                    className="rounded-full border border-dusty-rose bg-blush-oat px-4 py-1.5 text-sm font-bold text-espresso-brown no-underline transition-colors hover:border-espresso-brown hover:bg-espresso-brown hover:text-milk dark:border-roast-border dark:bg-roast-surface dark:text-milk dark:hover:bg-dusty-rose"
                >
                    See All &rarr;
                </Link>
            </div>

            <div className="relative flex items-center">
                <button
                    type="button"
                    onClick={() => handleScroll(-1)}
                    aria-label={`Scroll ${title} left`}
                    className="absolute left-1.5 top-1/2 z-10 inline-flex h-[38px] w-[38px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-dusty-rose bg-milk font-bold text-espresso-brown shadow-[0_4px_12px_rgba(59,47,42,0.16)] transition-all hover:scale-105 hover:border-espresso-brown hover:bg-espresso-brown hover:text-milk lg:-left-[19px] dark:border-roast-border dark:bg-roast-surface dark:text-milk dark:hover:bg-dusty-rose"
                >
                    &#8592;
                </button>

                <div
                    ref={trackRef}
                    className="no-scrollbar flex w-full snap-x snap-mandatory flex-nowrap items-stretch gap-6 overflow-x-auto scroll-smooth py-1"
                >
                    {products.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            onOpenModal={onOpenModal}
                            className="w-[260px] shrink-0 snap-start sm:w-[270px]"
                        />  
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => handleScroll(1)}
                    aria-label={`Scroll ${title} right`}
                    className="absolute right-1.5 top-1/2 z-10 inline-flex h-[38px] w-[38px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-dusty-rose bg-milk font-bold text-espresso-brown shadow-[0_4px_12px_rgba(59,47,42,0.16)] transition-all hover:scale-105 hover:border-espresso-brown hover:bg-espresso-brown hover:text-milk lg:-right-[19px] dark:border-roast-border dark:bg-roast-surface dark:text-milk dark:hover:bg-dusty-rose"
                >
                    &#8594;
                </button>
            </div>
        </section>
    );
};