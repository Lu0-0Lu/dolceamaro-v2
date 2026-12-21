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
            {/* Soft Camera-Depth Spotlight (no hard circle rim) */}
            <div className="relative mx-auto aspect-square w-full max-w-[175px] sm:max-w-[215px] lg:max-w-[235px]">
                {/* Out-of-Focus Ambient Bokeh Halo */}
                <div
                    aria-hidden="true"
                    className="product-depth-halo pointer-events-none absolute -inset-3 rounded-full opacity-85 transition-[transform,opacity] duration-300 group-hover:scale-110 group-hover:opacity-100"
                />

                {/* Soft Grounded Contact Shadow */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[10%] left-1/2 h-4 w-[50%] -translate-x-1/2 rounded-full bg-espresso-brown/15 blur-lg transition-all duration-300 group-hover:w-[42%] group-hover:opacity-70 dark:bg-black/50"
                />

                {/* Focused Cutout Image */}
                <div className="relative z-10 flex h-full w-full items-center justify-center">
                    <ImageWithFallback
                        src={product.image}
                        alt={product.name}
                        className="product-cutout-shadow h-[90%] w-[90%] object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.06]"
                    />
                </div>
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