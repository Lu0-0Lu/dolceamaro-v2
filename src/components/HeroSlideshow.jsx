import { useEffect, useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { CART_ACTIONS } from '@/reducers/cartReducer';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { formatPrice } from '@/utils/catalogHelpers';

export const HeroSlideshow = ({ slides = []}) => {
    const { dispatch } = useCart();
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (slides.length <= 1 || isPaused) return;

        const intervalId = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % slides.length);
        }, 5000);

        return () => clearInterval(intervalId);
    }, [slides.length, isPaused]);

    if (slides.length === 0) return null;

    const currentIndex = activeIndex % slides.length;
    const currentSlide = slides[currentIndex];
    const defaultOption = currentSlide.options?.[0] ?? {
        label: 'Regular',
        addonPrice: 0,
    };

    const handlePrev = () => {
        setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
    };

    const handleNext = () => {
        setActiveIndex((prev) => (prev + 1) % slides.length);
    };

    const handleQuickOrder = () => {
        dispatch({
            type: CART_ACTIONS.ADD_ITEM,
            payload: { product: currentSlide, option: defaultOption },
        });
    };

    return (
        <section
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="relative overflow-hidden bg-gradient-to-br from-espresso-brown to-cocoa-taupe text-milk dark:from-roast-surface dark:to-roast-bg"
        >
            <div className="mx-auto flex min-h-[360px] max-w-[1200px] flex-col items-center justify-between gap-6 px-9 py-8 text-center md:min-h-[410px] md:flex-row md:gap-10 md:px-18 md:py-11 md:text-left">
                {/* Animated Slide Text */}
                <div
                    key={`text-${currentSlide.id}`}
                    className="animate-slide-fade-up z-10 max-w-[530px]"
                >
                    <span className="mb-3.5 inline-block rounded-full bg-dusty-rose px-3.5 py-1 text-xs font-bold uppercase tracking-[0.08em] text-white">
                        Featured &bull; {currentSlide.category}
                    </span>

                    <h1 className="mb-3.5 text-[1.75rem] font-bold leading-tight md:text-[2.5rem]">
                        {currentSlide.name}
                    </h1>

                    <p className="mb-6 text-base text-blush-oat">
                        {currentSlide.description}
                    </p>

                    <button
                        type="button"
                        onClick={handleQuickOrder}
                        className="cursor-pointer rounded-lg bg-dusty-rose px-7 py-3 text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,0,0,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-blush-oat hover:text-espresso-brown"
                    >
                        Order Now &bull; {formatPrice(currentSlide.price)}
                    </button>
                </div>

                {/* Popped Floating Hero Visual */}
                <div
                    key={`img-${currentSlide.id}`}
                    className="animate-slide-pop-in relative flex shrink-0 items-center justify-center md:w-[390px]"
                >
                    <div className="pointer-events-none absolute h-[220px] w-[220px] rounded-full bg-[radial-gradient(circle,rgba(232,216,206,0.22)_0%,rgba(232,216,206,0)_72%)] md:h-[310px] md:w-[310px]" />
                    <ImageWithFallback
                        src={currentSlide.heroImage || currentSlide.image}
                        alt={currentSlide.name}
                        className="animate-hero-float relative z-10 h-[220px] w-[220px] object-contain mix-blend-lighten drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:scale-105 md:h-[350px] md:w-[350px]"
                    />
                </div>
            </div>

            {/* Prev / Next Arrows */}
            {slides.length > 1 && (
                <>
                    <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous slide"
                        className="absolute left-0 top-1/2 z-10 h-[46px] w-[42px] -translate-y-1/2 cursor-pointer rounded-r-md bg-blush-oat/20 text-xl text-milk transition-colors hover:bg-dusty-rose"
                    >
                        &#8249;
                    </button>
                    <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next slide"
                        className="absolute right-0 top-1/2 z-10 h-[46px] w-[42px] -translate-y-1/2 cursor-pointer rounded-l-md bg-blush-oat/20 text-xl text-milk transition-colors hover:bg-dusty-rose"
                    >
                        &#8250;
                    </button>

                    {/* Slide Dots */}
                    <div className="flex justify-center gap-2 pb-5">
                        {slides.map((slide, idx) => (
                            <button
                                key={slide.id}
                                type="button"
                                onClick={() => setActiveIndex(idx)}
                                aria-label={`Go to slide ${idx + 1}`}
                                className={`h-2.5 cursor-pointer rounded-full transition-all duration-200 ${
                                    idx === currentIndex
                                        ? 'w-6 bg-blush-oat'
                                        : 'w-2.5 bg-milk/35 hover:bg-milk/60'
                                }`}
                            />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
};