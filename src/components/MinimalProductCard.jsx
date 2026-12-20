import { ImageWithFallback } from '@/components/ImageWithFallback';
import { Price } from '@/components/Price';

export const MinimalProductCard = ({ product, onOpenModal, index = 0 }) => {
    const eyebrow = product.featured
        ? 'Signature Pick'
        : product.optionLabel || product.category;

    const cardDelay = `${Math.min(index * 24, 200)}ms`;

    return (
        <button
            type="button"
            style={{ '--card-delay': cardDelay }}
            onClick={() => onOpenModal(product)}
            className="animate-product-settle group flex h-full w-full cursor-pointer flex-col items-center rounded-3xl p-2 text-center transition-all duration-200 hover:-translate-y-1 active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose sm:p-3"
        >
            <div className="relative mx-auto flex aspect-square w-full max-w-[175px] items-center justify-center rounded-full bg-blush-oat/60 p-4 ring-1 ring-espresso-brown/5 transition-all duration-300 group-hover:bg-blush-oat/90 group-hover:shadow-lg group-hover:ring-dusty-rose/30 sm:max-w-[215px] sm:p-5 lg:max-w-[235px] dark:bg-roast-surface/65 dark:ring-white/[0.04] dark:group-hover:bg-roast-surface dark:group-hover:ring-dusty-rose/35">
                <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="product-cutout-shadow h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
                />
            </div>

            <div className="mt-4 flex flex-1 flex-col items-center px-1 sm:mt-5">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-dusty-rose sm:text-[11px]">
                    {eyebrow}
                </span>

                <h3 className="mt-1 line-clamp-2 min-h-[2.6rem] text-sm font-bold leading-snug text-espresso-brown sm:min-h-[3.2rem] sm:text-base lg:text-lg dark:text-milk">
                    {product.name}
                </h3>

                <Price
                    amount={product.price}
                    className="mt-auto pt-2 text-base font-extrabold text-espresso-brown sm:text-lg lg:text-xl dark:text-milk"
                />
            </div>
        </button>
    );
};