import { ImageWithFallback } from '@/components/ImageWithFallback';
import { formatPrice } from '@/utils/catalogHelpers';

export const ProductCard = ({ product, onOpenModal, className = 'w-full' }) => {
    return (
        <article
            className={`group relative flex h-full min-w-0 flex-col rounded-xl border border-blush-oat bg-white p-4 transition-all hover:border-dusty-rose hover:shadow-md focus-within:ring-2 focus-within:ring-dusty-rose dark:border-roast-border dark:bg-roast-surface ${className}`}
        >
            <div className="mb-4 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-milk/70 p-3 dark:bg-roast-bg">
                <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
            </div>

            <div className="flex flex-1 flex-col">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cocoa-taupe dark:text-roast-muted">
                    {product.category}
                </span>

                <h3 className="mb-4 mt-1 line-clamp-2 min-h-[2.75rem] text-[15px] font-bold leading-snug text-espresso-brown dark:text-milk">
                    {product.name}
                </h3>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-blush-oat pt-3 dark:border-roast-border">
                    <span className="whitespace-nowrap text-base font-extrabold text-espresso-brown dark:text-milk">
                        {formatPrice(product.price)}
                    </span>
                    <button
                        type="button"
                        onClick={() => onOpenModal(product)}
                        aria-label={`Order ${product.name}`}
                        className="shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-espresso-brown px-3.5 py-1.5 text-xs font-bold text-milk transition-colors before:absolute before:inset-0 before:rounded-xl before:content-[''] hover:bg-dusty-rose focus:outline-none dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                    >
                        Order
                    </button>
                </div>
            </div>
        </article>
    );
};