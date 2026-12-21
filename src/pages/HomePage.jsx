import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { HeroSlideshow } from '@/components/HeroSlideshow';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { MinimalProductCard } from '@/components/MinimalProductCard';
import { ProductModal } from '@/components/ProductModal';
import { Spinner } from '@/components/Spinner';
import { getDynamicCategories } from '@/utils/catalogHelpers';

const useRevealOnScroll = () => {
    const ref = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const prefersReducedMotion = window.matchMedia?.(
            '(prefers-reduced-motion: reduce)'
        )?.matches;

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            const rafId = requestAnimationFrame(() => setIsVisible(true));
            return () => cancelAnimationFrame(rafId);
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return { ref, isVisible };
};

const pickBalancedHighlights = (products = [], limit = 4) => {
    const featured = products.filter((item) => item.featured);
    const pool = featured.length ? featured : products;

    const buckets = new Map();
    for (const item of pool) {
        const key = item.category || 'Other';
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(item);
    }

    const picked = [];
    const pickedIds = new Set();
    const groups = Array.from(buckets.values());

    let added = true;
    let round = 0;
    while (picked.length < limit && added) {
        added = false;
        for (const group of groups) {
            const candidate = group[round];
            if (candidate && !pickedIds.has(candidate.id)) {
                picked.push(candidate);
                pickedIds.add(candidate.id);
                added = true;
                if (picked.length >= limit) break;
            }
        }
        round += 1;
    }

    if (picked.length < limit) {
        for (const item of products) {
            if (picked.length >= limit) break;
            if (!pickedIds.has(item.id)) {
                picked.push(item);
                pickedIds.add(item.id);
            }
        }
    }

    return { highlights: picked, totalFeatured: featured.length };
};

const HomeShelf = ({
    eyebrow,
    title,
    linkLabel,
    linkTo,
    itemCount,
    sectionClassName = 'pt-8 lg:pt-10',
    children,
}) => {
    const { ref: sectionRef, isVisible } = useRevealOnScroll();
    const trackRef = useRef(null);
    const [canPrev, setCanPrev] = useState(false);
    const [canNext, setCanNext] = useState(false);

    const updateScrollState = useCallback(() => {
        const el = trackRef.current;
        if (!el) return;
        setCanPrev(el.scrollLeft > 4);
        setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }, []);

    useEffect(() => {
        const el = trackRef.current;
        if (!el) return;

        updateScrollState();
        const observer = new ResizeObserver(updateScrollState);
        observer.observe(el);
        el.addEventListener('scroll', updateScrollState, { passive: true });

        return () => {
            observer.disconnect();
            el.removeEventListener('scroll', updateScrollState);
        };
    }, [itemCount, updateScrollState]);

    const scrollByPage = (direction) => {
        const el = trackRef.current;
        if (!el) return;
        const step = Math.max(el.clientWidth * 0.9, 260);
        el.scrollBy({ left: direction * step, behavior: 'smooth' });
    };

    const hasOverflow = canPrev || canNext;
    const centerOnDesktop = itemCount > 0 && itemCount <= 3 ? 'lg:justify-center' : '';

    return (
        <section
            ref={sectionRef}
            className={`reveal-section mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 ${sectionClassName} ${
                isVisible ? 'is-visible' : ''
            }`}
        >
            {/* Consistent Section Header */}
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-blush-oat pb-4 dark:border-roast-border">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-dusty-rose">
                        {eyebrow}
                    </span>
                    <h2 className="font-serif-brand mt-1 text-3xl font-bold italic text-espresso-brown sm:text-4xl dark:text-milk">
                        {title}
                    </h2>
                </div>

                <div className="flex items-center gap-2.5">
                    {hasOverflow && (
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => scrollByPage(-1)}
                                disabled={!canPrev}
                                aria-label={`Scroll ${title} left`}
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-blush-oat bg-white/55 text-cocoa-taupe transition-colors hover:border-dusty-rose/50 hover:bg-blush-oat/70 hover:text-espresso-brown active:scale-90 disabled:cursor-not-allowed disabled:opacity-30 dark:border-roast-border dark:bg-roast-surface/85 dark:text-blush-oat dark:hover:border-dusty-rose/50 dark:hover:bg-dusty-rose/20 dark:hover:text-milk"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    className="h-4 w-4"
                                >
                                    <path d="M15 18l-6-6 6-6" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollByPage(1)}
                                disabled={!canNext}
                                aria-label={`Scroll ${title} right`}
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-blush-oat bg-white/55 text-cocoa-taupe transition-colors hover:border-dusty-rose/50 hover:bg-blush-oat/70 hover:text-espresso-brown active:scale-90 disabled:cursor-not-allowed disabled:opacity-30 dark:border-roast-border dark:bg-roast-surface/85 dark:text-blush-oat dark:hover:border-dusty-rose/50 dark:hover:bg-dusty-rose/20 dark:hover:text-milk"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    className="h-4 w-4"
                                >
                                    <path d="M9 18l6-6-6-6" />
                                </svg>
                            </button>
                        </div>
                    )}

                    <Link
                        to={linkTo}
                        className="group inline-flex h-10 items-center gap-2 rounded-full border border-dusty-rose/35 bg-blush-oat/60 px-5 text-sm font-semibold text-espresso-brown no-underline transition-colors hover:border-dusty-rose/60 hover:bg-dusty-rose hover:text-milk active:scale-95 dark:border-dusty-rose/30 dark:bg-dusty-rose/15 dark:text-blush-oat dark:hover:border-dusty-rose/55 dark:hover:bg-dusty-rose/25 dark:hover:text-milk"
                    >
                        <span>{linkLabel}</span>
                        <span
                            aria-hidden="true"
                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                        >
                            &rarr;
                        </span>
                    </Link>
                </div>
            </div>

            {/* Single-Row Snap Track (4 across on desktop, 2 on mobile) */}
            <div
                ref={trackRef}
                className={`no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pt-3 sm:gap-8 ${centerOnDesktop}`}
            >
                {children}
            </div>
        </section>
    );
};

export const HomePage = () => {
    const { products, loading, error, refetch } = useProducts();
    const [selectedProduct, setSelectedProduct] = useState(null);

    const { highlights: featuredPicks } = useMemo(() => {
        const featuredCount = products.filter((item) => item.featured).length;
        return pickBalancedHighlights(products, featuredCount || 4);
    }, [products]);

    // Pick category thumbnails distinct from the first 4 visible Signature Highlights
    const collectionCards = useMemo(() => {
        const initialHighlightIds = new Set(
            featuredPicks.slice(0, 4).map((item) => item.id)
        );
        const categories = getDynamicCategories(products);

        return categories.map((cat) => {
            const items = products.filter((p) => p.category === cat.name);
            const alternate = items.find(
                (p) => p.image && !initialHighlightIds.has(p.id)
            );
            const fallback = items.find((p) => p.image);
            return {
                ...cat,
                sampleImage: alternate?.image || fallback?.image || '',
            };
        });
    }, [products, featuredPicks]);

    if (loading) {
        return (
            <div className="bg-cafe-ambient min-h-[calc(100vh-80px)]">
                <Spinner label="Brewing the Dolceamaro menu…" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-cafe-ambient min-h-[calc(100vh-80px)] px-6 py-24">
                <section className="mx-auto max-w-[700px] text-center">
                    <h1 className="font-serif-brand text-3xl font-bold italic text-espresso-brown dark:text-milk">
                        Couldn&apos;t Load Menu
                    </h1>
                    <p className="mt-3 text-base text-cocoa-taupe dark:text-roast-muted">
                        {error} &mdash; make sure the API server is running (`npm start`).
                    </p>
                    <button
                        type="button"
                        onClick={refetch}
                        className="mt-6 cursor-pointer rounded-full bg-espresso-brown px-7 py-3 text-sm font-bold text-milk transition-all hover:bg-dusty-rose active:scale-95 dark:bg-blush-oat dark:text-espresso-brown"
                    >
                        Retry
                    </button>
                </section>
            </div>
        );
    }

    const shelfItemWidth =
        'w-[calc(50%-0.5rem)] shrink-0 snap-start sm:w-[calc(50%-1rem)] lg:w-[calc(25%-1.5rem)]';

    return (
        <div className="bg-cafe-ambient">
            <HeroSlideshow slides={featuredPicks} onOpenModal={setSelectedProduct} />

            {/* Shelf 1: Dynamic Categories */}
            {collectionCards.length > 0 && (
                <HomeShelf
                    eyebrow="Shop Collections"
                    title="Browse by Category"
                    linkLabel="View All"
                    linkTo="/menu"
                    itemCount={collectionCards.length}
                    sectionClassName="pt-8 lg:pt-10"
                >
                    {collectionCards.map((cat, index) => (
                        <div
                            key={cat.slug}
                            style={{ '--card-delay': `${Math.min(index * 45, 200)}ms` }}
                            className={`${shelfItemWidth} shelf-card`}
                        >
                            <Link
                                to={`/menu?category=${encodeURIComponent(cat.slug)}`}
                                className="group flex h-full flex-col items-center rounded-3xl p-2 text-center no-underline transition-all duration-200 hover:-translate-y-1 active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose sm:p-3"
                            >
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
                                        {cat.sampleImage && (
                                            <ImageWithFallback
                                                src={cat.sampleImage}
                                                alt={cat.name}
                                                className="product-cutout-shadow h-[90%] w-[90%] object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.06]"
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="mt-4 flex flex-1 flex-col items-center px-1 sm:mt-5">
                                    <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-espresso-brown sm:text-lg lg:text-xl dark:text-milk">
                                        {cat.name}
                                    </h3>

                                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-blush-oat/70 bg-white/45 px-4 py-1.5 text-xs font-semibold text-cocoa-taupe transition-colors duration-200 group-hover:border-dusty-rose/50 group-hover:bg-blush-oat/80 group-hover:text-espresso-brown dark:border-roast-border/80 dark:bg-roast-surface/65 dark:text-roast-muted dark:group-hover:border-dusty-rose/45 dark:group-hover:bg-dusty-rose/20 dark:group-hover:text-blush-oat">
                                        <span>Explore</span>
                                        <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                                            &rarr;
                                        </span>
                                    </span>
                                </div>
                            </Link>
                        </div>
                    ))}
                </HomeShelf>
            )}

            {/* Shelf 2: Signature Highlights (all featured picks scrollable in one row) */}
            {featuredPicks.length > 0 && (
                <HomeShelf
                    eyebrow="Handcrafted Favorites"
                    title="Signature Highlights"
                    linkLabel="View Full Menu"
                    linkTo="/menu"
                    itemCount={featuredPicks.length}
                    sectionClassName="py-12 lg:py-16"
                >
                    {featuredPicks.map((product, index) => (
                        <div
                            key={product.id}
                            style={{ '--card-delay': `${Math.min(index * 45, 200)}ms` }}
                            className={`${shelfItemWidth} shelf-card`}
                        >
                            <MinimalProductCard
                                product={product}
                                index={index}
                                onOpenModal={setSelectedProduct}
                            />
                        </div>
                    ))}
                </HomeShelf>
            )}

            <ProductModal
                product={selectedProduct}
                allProducts={products}
                onSelectProduct={setSelectedProduct}
                onClose={() => setSelectedProduct(null)}
            />
        </div>
    );
};