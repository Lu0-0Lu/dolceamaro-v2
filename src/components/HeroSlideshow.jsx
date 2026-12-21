import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { CART_ACTIONS } from '@/reducers/cartReducer';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { Price } from '@/components/Price';

const getCircularOffset = (index, activeIndex, total) => {
    let diff = index - activeIndex;
    const half = total / 2;

    if (diff > half) diff -= total;
    if (diff < -half) diff += total;

    return diff;
};

const getSlideMotionData = (offset, stageWidth, total) => {
    const abs = Math.abs(offset);
    const sign = Math.sign(offset);
    const isMobile = stageWidth < 640;
    const isTablet = stageWidth >= 640 && stageWidth < 1024;
    const transition =
        'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease, filter 480ms ease';

    if (abs === 0) {
        return {
            filterClass: 'hero-slide-active',
            style: {
                transform: 'translate3d(0px, 0px, 0px) scale(1)',
                opacity: 1,
                zIndex: 30,
                pointerEvents: 'auto',
                transition,
            },
        };
    }

    if (abs === 1) {
        const x = Math.round(
            sign * stageWidth * (isMobile ? 0.36 : isTablet ? 0.3 : 0.25)
        );
        const y = isMobile ? 12 : 16;
        const scale = isMobile ? 0.54 : isTablet ? 0.66 : 0.74;
        return {
            filterClass: 'hero-slide-near',
            style: {
                transform: `translate3d(${x}px, ${y}px, 0px) scale(${scale})`,
                opacity: isMobile ? 0.52 : 0.72,
                zIndex: 20,
                pointerEvents: 'auto',
                transition,
            },
        };
    }

    if (abs === 2 && !isMobile && total >= 5) {
        const x = Math.round(sign * stageWidth * (isTablet ? 0.49 : 0.44));
        const scale = isTablet ? 0.42 : 0.48;
        return {
            filterClass: 'hero-slide-far',
            style: {
                transform: `translate3d(${x}px, 28px, 0px) scale(${scale})`,
                opacity: isTablet ? 0.25 : 0.32,
                zIndex: 10,
                pointerEvents: 'none',
                transition,
            },
        };
    }

    const x = Math.round(sign * stageWidth * (abs === 2 ? 0.54 : 0.64));
    return {
        filterClass: 'hero-slide-hidden',
        style: {
            transform: `translate3d(${x}px, 34px, 0px) scale(0.24)`,
            opacity: 0,
            zIndex: 0,
            pointerEvents: 'none',
            transition,
        },
    };
};

export const HeroSlideshow = ({ slides = [], onOpenModal }) => {
    const { dispatch } = useCart();
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [justAddedId, setJustAddedId] = useState(null);
    const [stageWidth, setStageWidth] = useState(1280);

    const stageRef = useRef(null);
    const addedTimerRef = useRef(null);
    const touchStartXRef = useRef(null);

    const currentIndex = slides.length ? activeIndex % slides.length : 0;
    const currentSlide = slides[currentIndex];

    useEffect(() => {
        const el = stageRef.current;
        if (!el) return;

        const measure = () => {
            if (el.clientWidth > 0) setStageWidth(el.clientWidth);
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);

        return () => observer.disconnect();
    }, [slides.length]);

    useEffect(() => {
        if (slides.length <= 1 || isPaused) return;

        const intervalId = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % slides.length);
        }, 5000);

        return () => clearInterval(intervalId);
    }, [slides.length, isPaused, currentIndex]);

    useEffect(() => {
        return () => {
            if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
        };
    }, []);

    if (slides.length === 0) return null;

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

    const handleKeyDown = (e) => {
        if (slides.length <= 1) return;
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            handlePrev();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            handleNext();
        }
    };

    const handleTouchStart = (e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
    };

    const handleTouchEnd = (e) => {
        if (touchStartXRef.current === null || slides.length <= 1) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
        const deltaX = endX - touchStartXRef.current;
        touchStartXRef.current = null;

        if (Math.abs(deltaX) < 45) return;
        if (deltaX < 0) handleNext();
        else handlePrev();
    };

    const handleQuickOrder = () => {
        dispatch({
            type: CART_ACTIONS.ADD_ITEM,
            payload: { product: currentSlide, option: defaultOption },
        });

        setJustAddedId(currentSlide.id);
        if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
        addedTimerRef.current = setTimeout(() => {
            setJustAddedId(null);
        }, 1200);
    };

    const isJustAdded = justAddedId === currentSlide.id;

    return (
        <section
            tabIndex={0}
            aria-roledescription="carousel"
            aria-label="Featured menu items"
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative flex min-h-[540px] w-full flex-col overflow-hidden bg-gradient-to-b from-[#EDE0D3] via-[#F5ECE3] to-transparent text-espresso-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose/50 sm:min-h-[595px] lg:min-h-[605px] xl:min-h-[630px] dark:from-[#211713] dark:via-[#1b1310] dark:to-transparent dark:text-milk"
        >
            {/* Subtle theme-aware spotlight behind the active product */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[34%] h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.72)_0%,rgba(232,216,206,0.32)_48%,transparent_72%)] sm:w-[860px] dark:bg-[radial-gradient(ellipse_at_center,rgba(205,156,140,0.16)_0%,rgba(140,94,74,0.06)_48%,transparent_72%)]"
            />

                        {/* Full-Bleed Depth-Stack Visual Stage */}
                        <div
                            ref={stageRef}
                            className="animate-hero-stage-in relative mt-3 h-[265px] w-full shrink-0 sm:mt-4 sm:h-[320px] lg:h-[360px] xl:h-[380px]"
                        >
                {/* Grounded contact shadow beneath the active item */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2 left-1/2 z-10 h-7 w-[170px] -translate-x-1/2 rounded-full bg-espresso-brown/20 blur-xl sm:bottom-3 sm:h-9 sm:w-[230px] lg:w-[280px] dark:bg-black/55"
                />

                {/* Persistent Slide Track */}
                {slides.map((slide, idx) => {
                    const offset = getCircularOffset(
                        idx,
                        currentIndex,
                        slides.length
                    );
                    const isActive = offset === 0;
                    const isAdjacent = Math.abs(offset) === 1;
                    const { filterClass, style: slideStyle } = getSlideMotionData(
                        offset,
                        stageWidth,
                        slides.length
                    );
                    const hasCustomHero = Boolean(slide.heroImage);
                    const displaySrc = slide.heroImage || slide.image;

                    return (
                        <div
                            key={slide.id}
                            className="pointer-events-none absolute inset-0 flex items-center justify-center"
                        >
                            <button
                                type="button"
                                tabIndex={isActive || isAdjacent ? 0 : -1}
                                aria-hidden={!isActive && !isAdjacent}
                                aria-label={
                                    isActive
                                        ? `View options for ${slide.name}`
                                        : `View ${slide.name}`
                                }
                                onClick={() => {
                                    if (isActive) onOpenModal?.(slide);
                                    else if (isAdjacent) setActiveIndex(idx);
                                }}
                                style={slideStyle}
                                className={`${filterClass} ${isActive ? 'group/active' : ''} flex h-[225px] w-[225px] items-center justify-center bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose sm:h-[285px] sm:w-[285px] lg:h-[335px] lg:w-[335px] xl:h-[360px] xl:w-[360px] ${
                                    isActive || isAdjacent
                                        ? 'cursor-pointer'
                                        : 'cursor-default'
                                } ${hasCustomHero ? 'dark:mix-blend-lighten' : ''}`}
                            >
                                <ImageWithFallback
                                    src={displaySrc}
                                    alt={slide.name}
                                    className={`h-full w-full object-contain transition-[transform,scale] duration-300 ${
                                        isActive
                                            ? 'animate-hero-breathe hero-cutout-active group-hover/active:scale-[1.04] group-hover/active:[animation-play-state:paused]'
                                            : 'hero-cutout-peek hover:scale-105'
                                    }`}
                                />
                            </button>
                        </div>
                    );
                })}

                {/* Theme-aware left/right edge fade */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-30 hidden w-24 bg-gradient-to-r from-[#F5ECE3]/90 to-transparent sm:block dark:from-[#18110e]/85"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 z-30 hidden w-24 bg-gradient-to-l from-[#F5ECE3]/90 to-transparent sm:block dark:from-[#18110e]/85"
                />

                {/* Mobile-only blended chevrons (< >) */}
                {slides.length > 1 && (
                    <div className="sm:hidden">
                        <button
                            type="button"
                            onClick={handlePrev}
                            aria-label="Previous slide"
                            className="absolute left-1 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-transparent text-espresso-brown/45 transition-all duration-200 hover:text-espresso-brown active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose/60 dark:text-milk/45 dark:hover:text-milk"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                className="h-8 w-8"
                            >
                                <path d="M15 18l-6-6 6-6" />
                            </svg>
                        </button>
                        <button
                            type="button"
                            onClick={handleNext}
                            aria-label="Next slide"
                            className="absolute right-1 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-transparent text-espresso-brown/45 transition-all duration-200 hover:text-espresso-brown active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose/60 dark:text-milk/45 dark:hover:text-milk"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                className="h-8 w-8"
                            >
                                <path d="M9 18l6-6-6-6" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>

            {/* Top-anchored static copy + Order Now CTA, flanked by blended < > chevrons */}
            <div className="relative mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-between px-4 pb-6 pt-2 text-center sm:px-14 sm:pb-7 lg:px-16">
                {slides.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={handlePrev}
                            aria-label="Previous slide"
                            className="absolute left-3 hidden -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-transparent p-2 text-espresso-brown/35 transition-all duration-200 hover:-translate-x-0.5 hover:text-espresso-brown active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose/60 sm:top-[62px] sm:flex lg:left-4 lg:top-[63px] dark:text-milk/35 dark:hover:text-milk"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                className="h-9 w-9 lg:h-11 lg:w-11"
                            >
                                <path d="M15 18l-6-6 6-6" />
                            </svg>
                        </button>
                        <button
                            type="button"
                            onClick={handleNext}
                            aria-label="Next slide"
                            className="absolute right-3 hidden -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-transparent p-2 text-espresso-brown/35 transition-all duration-200 hover:translate-x-0.5 hover:text-espresso-brown active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose/60 sm:top-[62px] sm:flex lg:right-4 lg:top-[63px] dark:text-milk/35 dark:hover:text-milk"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                className="h-9 w-9 lg:h-11 lg:w-11"
                            >
                                <path d="M9 18l6-6-6-6" />
                            </svg>
                        </button>
                    </>
                )}

                <div
                    key={`meta-${currentSlide.id}`}
                    className="animate-hero-copy flex w-full max-w-[960px] flex-col items-center justify-start"
                >
                    <span className="inline-block rounded-full bg-dusty-rose/20 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-espresso-brown ring-1 ring-dusty-rose/40 dark:bg-dusty-rose/25 dark:text-blush-oat">
                        {currentSlide.category}
                    </span>

                    <h1 className="mt-2.5 line-clamp-2 text-balance text-[1.65rem] font-extrabold leading-[1.1] tracking-tight sm:text-[2.1rem] lg:text-[2.35rem] xl:text-[2.55rem]">
                        {currentSlide.name}
                    </h1>

                    <p className="mt-2 line-clamp-2 min-h-[2.8rem] max-w-[540px] text-sm leading-relaxed text-cocoa-taupe sm:text-[15px] dark:text-blush-oat/85">
                        {currentSlide.description || ''}
                    </p>
                </div>

                <div className="mt-auto shrink-0 pt-3">
                    <button
                        type="button"
                        onClick={handleQuickOrder}
                        className={`inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-8 text-sm font-extrabold shadow-[0_8px_20px_rgba(59,47,42,0.18)] transition-all duration-200 hover:-translate-y-0.5 active:scale-95 sm:px-9 sm:text-[15px] dark:shadow-[0_10px_24px_rgba(0,0,0,0.28)] ${
                            isJustAdded
                                ? 'animate-quick-pop bg-dusty-rose text-white'
                                : 'bg-espresso-brown text-milk hover:bg-dusty-rose dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-white'
                        }`}
                    >
                        {isJustAdded ? (
                            <span>Added to Cart &#10003;</span>
                        ) : (
                            <>
                                <span>Order Now</span>
                                <span aria-hidden="true" className="opacity-40">
                                    &bull;
                                </span>
                                <Price
                                    amount={currentSlide.price}
                                    symbolClassName="opacity-75"
                                />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </section>
    );
};   