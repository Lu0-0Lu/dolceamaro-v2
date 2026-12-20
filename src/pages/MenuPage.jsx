import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { MinimalProductCard } from '@/components/MinimalProductCard';
import { ProductModal } from '@/components/ProductModal';
import { Spinner } from '@/components/Spinner';
import { getDynamicCategories } from '@/utils/catalogHelpers';

const CategoryIcon = ({ slug, isActive }) => {
    const iconStroke = isActive
        ? 'text-espresso-brown lg:text-milk dark:text-milk lg:dark:text-espresso-brown'
        : 'text-cocoa-taupe group-hover:text-espresso-brown dark:text-roast-muted dark:group-hover:text-milk';

    const match = slug.toLowerCase();

    if (match === 'all') {
        return (
            <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 ${iconStroke}`} fill="none">
                <rect x="3" y="3" width="8" height="8" rx="2.2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.9" />
                <rect x="13" y="3" width="8" height="8" rx="2.2" stroke="currentColor" strokeWidth="1.9" />
                <rect x="3" y="13" width="8" height="8" rx="2.2" stroke="currentColor" strokeWidth="1.9" />
                <rect x="13" y="13" width="8" height="8" rx="2.2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.9" />
            </svg>
        );
    }

    if (match.includes('coffee') || match.includes('espresso') || match.includes('latte')) {
        return (
            <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 ${iconStroke}`} fill="none">
                <path
                    d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"
                    fill="currentColor"
                    fillOpacity="0.22"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                />
                <path d="M16 10.5h1.5a3 3 0 1 1 0 6H15.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                <path d="M7.5 3.5c0 1.4-1.2 1.6-1.2 3M11.5 3c0 1.4-1.2 1.6-1.2 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
        );
    }

    if (match.includes('sweet') || match.includes('bread') || match.includes('pastry') || match.includes('cake')) {
        return (
            <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 ${iconStroke}`} fill="none">
                <path
                    d="M4 13.5 13 6l7 7.5H4Z"
                    fill="currentColor"
                    fillOpacity="0.24"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                />
                <path d="M4 13.5v5.2a1.3 1.3 0 0 0 1.3 1.3h13.4a1.3 1.3 0 0 0 1.3-1.3v-5.2" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                <path d="M4 16.8h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2" />
                <circle cx="13" cy="4.2" r="1.4" fill="currentColor" />
            </svg>
        );
    }

    if (match.includes('pasta') || match.includes('noodle') || match.includes('food')) {
        return (
            <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 ${iconStroke}`} fill="none">
                <path
                    d="M3 13h18a8.5 8.5 0 0 1-18 0Z"
                    fill="currentColor"
                    fillOpacity="0.22"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                />
                <path d="M7.5 13c0-2 2-3.4 4.5-3.4s4.5 1.4 4.5 3.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M13 9.4 17.5 4M10.5 9.6 14 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
        );
    }

    if (match.includes('tea') || match.includes('matcha') || match.includes('leaf')) {
        return (
            <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 ${iconStroke}`} fill="none">
                <path
                    d="M19.5 4.5C12 4.5 5.5 8.8 5.5 16.5c0 1.2.2 2.2.4 3 1-.1 2.1 0 3.2-.2 7.2-1 10.4-7.1 10.4-14.8Z"
                    fill="currentColor"
                    fillOpacity="0.24"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                />
                <path d="M4 20.5c3.5-3.8 7.5-7 12-9.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 ${iconStroke}`} fill="none">
            <path
                d="M12 3l2.3 5.2L20 10.2l-4.2 3.8L17 20l-5-3-5 3 1.2-6L4 10.2l5.7-2L12 3Z"
                fill="currentColor"
                fillOpacity="0.22"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
            />
        </svg>
    );
};

export const MenuPage = () => {
    const { products, loading, error, refetch } = useProducts();
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [activeSlug, setActiveSlug] = useState('all');
    const [highlightedSlug, setHighlightedSlug] = useState(null);
    const [headerHeight, setHeaderHeight] = useState(82);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isSearchExpanded, setIsSearchExpanded] = useState(false);

    const headerHeightRef = useRef(82);
    const asideRef = useRef(null);
    const searchInputRef = useRef(null);
    const sectionRefs = useRef(new Map());
    const navButtonRefs = useRef(new Map());
    const scrollRafRef = useRef(null);
    const spyRafRef = useRef(null);
    const highlightTimerRef = useRef(null);
    const isAutoScrollingRef = useRef(false);
    const lastScrolledParamRef = useRef(null);
    const pendingScrollSlugRef = useRef(null);

    const categories = useMemo(
        () => getDynamicCategories(products),
        [products]
    );

    const visibleSections = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        const matchesQuery = (item) =>
            !query ||
            item.name.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query) ||
            (item.description || '').toLowerCase().includes(query);

        return categories
            .map((cat) => ({
                ...cat,
                items: products.filter(
                    (item) => item.category === cat.name && matchesQuery(item)
                ),
            }))
            .filter((section) => section.items.length > 0);
    }, [products, categories, searchQuery]);

    // Collapse search into a circular icon on scroll unless expanded or filtering
    const isSearchCompact = isScrolled && !isSearchExpanded && !searchQuery.trim();

    useEffect(() => {
        const header = document.querySelector('header');
        if (!header) return;

        const updateHeight = () => {
            const nextHeight = Math.ceil(header.getBoundingClientRect().height);
            headerHeightRef.current = nextHeight;
            setHeaderHeight(nextHeight);
        };

        updateHeight();

        const observer = new ResizeObserver(updateHeight);
        observer.observe(header);
        window.addEventListener('resize', updateHeight);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', updateHeight);
        };
    }, []);

    const cancelScrollAnimation = useCallback(() => {
        if (scrollRafRef.current) {
            cancelAnimationFrame(scrollRafRef.current);
            scrollRafRef.current = null;
        }
        isAutoScrollingRef.current = false;
    }, []);

    const flashSection = useCallback((slug) => {
        setHighlightedSlug(null);
        if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
        requestAnimationFrame(() => {
            setHighlightedSlug(slug);
            highlightTimerRef.current = setTimeout(() => {
                setHighlightedSlug((prev) => (prev === slug ? null : prev));
            }, 950);
        });
    }, []);

    const animateScrollTo = useCallback(
        (targetY, onComplete) => {
            cancelScrollAnimation();

            const prefersReducedMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches;

            const maxScroll = Math.max(
                0,
                document.documentElement.scrollHeight - window.innerHeight
            );
            const clampedTarget = Math.min(Math.max(0, targetY), maxScroll);
            const startY = window.scrollY;
            const distance = clampedTarget - startY;

            if (prefersReducedMotion || Math.abs(distance) < 4) {
                window.scrollTo(0, clampedTarget);
                onComplete?.();
                return;
            }

            const duration = Math.min(650, Math.max(380, Math.abs(distance) * 0.35));
            const startTime = performance.now();
            isAutoScrollingRef.current = true;

            const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

            const step = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(1, elapsed / duration);
                window.scrollTo(0, startY + distance * easeOutCubic(progress));

                if (progress < 1) {
                    scrollRafRef.current = requestAnimationFrame(step);
                } else {
                    scrollRafRef.current = null;
                    isAutoScrollingRef.current = false;
                    onComplete?.();
                }
            };

            scrollRafRef.current = requestAnimationFrame(step);
        },
        [cancelScrollAnimation]
    );

    const scrollToSection = useCallback(
        (slug) => {
            if (slug === 'all') {
                setActiveSlug('all');
                animateScrollTo(0);
                return true;
            }

            const sectionEl = sectionRefs.current.get(slug);
            if (!sectionEl) return false;

            setActiveSlug(slug);
            const targetTop =
                sectionEl.getBoundingClientRect().top +
                window.scrollY -
                headerHeightRef.current -
                20;

            animateScrollTo(targetTop, () => flashSection(slug));
            return true;
        },
        [animateScrollTo, flashSection]
    );

    useEffect(() => {
        return () => {
            cancelScrollAnimation();
            if (spyRafRef.current) cancelAnimationFrame(spyRafRef.current);
            if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
        };
    }, [cancelScrollAnimation]);

    useEffect(() => {
        const handleUserScrollIntent = () => cancelScrollAnimation();
        window.addEventListener('wheel', handleUserScrollIntent, { passive: true });
        window.addEventListener('touchstart', handleUserScrollIntent, { passive: true });

        return () => {
            window.removeEventListener('wheel', handleUserScrollIntent);
            window.removeEventListener('touchstart', handleUserScrollIntent);
        };
    }, [cancelScrollAnimation]);

    // Track scroll position for both scroll-spy and morphing search collapse
    useEffect(() => {
        if (loading || visibleSections.length === 0) return;

        const updateFromScroll = () => {
            spyRafRef.current = null;
            const scrollY = window.scrollY;

            setIsScrolled((prev) => {
                const next = scrollY > 90;
                return prev === next ? prev : next;
            });

            if (isAutoScrollingRef.current) return;

            if (scrollY < 40) {
                setActiveSlug((prev) => (prev === 'all' ? prev : 'all'));
                return;
            }

            const isAtBottom =
                window.innerHeight + scrollY >=
                document.documentElement.scrollHeight - 24;

            if (isAtBottom) {
                const lastSlug = visibleSections[visibleSections.length - 1].slug;
                setActiveSlug((prev) => (prev === lastSlug ? prev : lastSlug));
                return;
            }

            const triggerLine = headerHeightRef.current + 96;
            let currentSlug = 'all';

            for (const section of visibleSections) {
                const el = sectionRefs.current.get(section.slug);
                if (!el) continue;
                if (el.getBoundingClientRect().top <= triggerLine) {
                    currentSlug = section.slug;
                } else {
                    break;
                }
            }

            setActiveSlug((prev) => (prev === currentSlug ? prev : currentSlug));
        };

        const handleScroll = () => {
            if (spyRafRef.current) return;
            spyRafRef.current = requestAnimationFrame(updateFromScroll);
        };

        updateFromScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (spyRafRef.current) {
                cancelAnimationFrame(spyRafRef.current);
                spyRafRef.current = null;
            }
        };
    }, [loading, visibleSections]);

    useEffect(() => {
        const aside = asideRef.current;
        const activeBtn = navButtonRefs.current.get(activeSlug);
        if (!aside || !activeBtn) return;

        const btnTop = activeBtn.offsetTop;
        const btnBottom = btnTop + activeBtn.offsetHeight;
        const viewTop = aside.scrollTop;
        const viewBottom = viewTop + aside.clientHeight;

        if (btnTop < viewTop + 12 || btnBottom > viewBottom - 12) {
            aside.scrollTo({
                top: Math.max(
                    0,
                    btnTop - aside.clientHeight / 2 + activeBtn.offsetHeight / 2
                ),
                behavior: 'smooth',
            });
        }
    }, [activeSlug]);

    const paramCategory = searchParams.get('category');

    useEffect(() => {
        if (loading || visibleSections.length === 0) return;
        if (!paramCategory || paramCategory === lastScrolledParamRef.current) return;

        const isValid = visibleSections.some((s) => s.slug === paramCategory);
        if (!isValid) return;

        lastScrolledParamRef.current = paramCategory;
        const rafId = requestAnimationFrame(() => scrollToSection(paramCategory));
        return () => cancelAnimationFrame(rafId);
    }, [loading, paramCategory, visibleSections, scrollToSection]);

    useEffect(() => {
        const pending = pendingScrollSlugRef.current;
        if (!pending) return;

        const rafId = requestAnimationFrame(() => {
            if (scrollToSection(pending)) {
                pendingScrollSlugRef.current = null;
            }
        });

        return () => cancelAnimationFrame(rafId);
    }, [visibleSections, scrollToSection]);

    const handleSelectCategory = (slug) => {
        lastScrolledParamRef.current = slug === 'all' ? null : slug;

        if (slug === 'all') {
            setSearchParams({}, { replace: true });
            scrollToSection('all');
            return;
        }

        setSearchParams({ category: slug }, { replace: true });

        if (!sectionRefs.current.has(slug) && searchQuery.trim()) {
            pendingScrollSlugRef.current = slug;
            setActiveSlug(slug);
            setSearchQuery('');
            return;
        }

        scrollToSection(slug);
    };

    const handleExpandSearch = () => {
        setIsSearchExpanded(true);
        requestAnimationFrame(() => {
            searchInputRef.current?.focus();
        });
    };

    const handleSearchBlur = () => {
        if (!searchQuery.trim()) {
            setIsSearchExpanded(false);
        }
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        searchInputRef.current?.focus();
    };

    const registerSectionRef = (slug) => (el) => {
        if (el) sectionRefs.current.set(slug, el);
        else sectionRefs.current.delete(slug);
    };

    const registerNavButtonRef = (slug) => (el) => {
        if (el) navButtonRefs.current.set(slug, el);
        else navButtonRefs.current.delete(slug);
    };

    if (loading) {
        return (
            <div className="bg-cafe-ambient min-h-[calc(100vh-80px)]">
                <Spinner label="Preparing the Dolceamaro menu…" />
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
                        {error}
                    </p>
                    <button
                        type="button"
                        onClick={refetch}
                        className="mt-6 cursor-pointer rounded-full bg-espresso-brown px-7 py-3 text-sm font-bold text-milk transition-all hover:bg-dusty-rose active:scale-95 dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                    >
                        Retry
                    </button>
                </section>
            </div>
        );
    }

    const totalVisibleItems = visibleSections.reduce(
        (sum, section) => sum + section.items.length,
        0
    );

    const railItems = [{ slug: 'all', name: 'All Menu' }, ...categories];

    return (
        <div className="bg-cafe-ambient min-h-[calc(100vh-80px)]">
            {/* Editorial Title Band (blends smoothly into ambient background) */}
            <div className="mx-auto max-w-[1360px] px-4 pb-3 pt-7 sm:px-6 md:pb-5 lg:px-10 lg:pt-10">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-dusty-rose">
                    Dolceamaro Collection
                </span>
                <h1 className="font-serif-brand mt-1 text-3xl font-bold italic tracking-tight text-espresso-brown sm:text-4xl lg:text-5xl dark:text-milk">
                    Our Menu
                </h1>
                <p className="mt-1.5 text-xs text-cocoa-taupe sm:text-sm dark:text-roast-muted">
                    {totalVisibleItems} handcrafted items across {categories.length}{' '}
                    categories
                </p>
            </div>

            {/* Persistent Morphing Search Capsule (full pill at top -> circular icon on scroll) */}
            <div
                style={{ top: `${headerHeight + 12}px` }}
                className="pointer-events-none sticky z-30 mx-auto -mt-1 flex max-w-[1360px] justify-end px-4 pb-3 sm:px-6 md:-mt-[76px] md:pb-6 lg:px-10"
            >
                <div
                    className={`pointer-events-auto relative flex h-12 items-center overflow-hidden rounded-full border backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isSearchCompact
                            ? 'w-12 border-dusty-rose/45 bg-white/85 shadow-lg hover:scale-105 hover:border-dusty-rose dark:border-dusty-rose/40 dark:bg-roast-surface/90'
                            : 'w-full border-blush-oat bg-white/90 shadow-md focus-within:border-dusty-rose focus-within:ring-2 focus-within:ring-dusty-rose/25 md:w-[340px] lg:w-[390px] dark:border-roast-border dark:bg-roast-surface/90'
                    }`}
                >
                    {/* Search Icon Button (expands capsule when compact) */}
                    <button
                        type="button"
                        onClick={handleExpandSearch}
                        aria-label={isSearchCompact ? 'Open menu search' : 'Search menu'}
                        className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center text-espresso-brown transition-colors hover:text-dusty-rose dark:text-milk dark:hover:text-dusty-rose"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                            <circle cx="11" cy="11" r="6.8" />
                            <line x1="20" y1="20" x2="16.1" y2="16.1" />
                        </svg>
                        {/* Active dot if collapsed while query exists */}
                        {isSearchCompact && searchQuery.trim() && (
                            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-dusty-rose" />
                        )}
                    </button>

                    <input
                        id="menu-search"
                        name="menuSearch"
                        autoComplete="off"
                        ref={searchInputRef}
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => setIsSearchExpanded(true)}
                        onBlur={handleSearchBlur}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                                if (searchQuery) setSearchQuery('');
                                else e.currentTarget.blur();
                            }
                        }}
                        placeholder="Search coffee, tea, pasta…"
                        aria-label="Search menu"
                        aria-hidden={isSearchCompact ? 'true' : undefined}
                        tabIndex={isSearchCompact ? -1 : 0}
                        className={`h-full min-w-0 flex-1 bg-transparent pr-3 text-sm text-espresso-brown placeholder:text-cocoa-taupe/70 focus:outline-none sm:text-base dark:text-milk dark:placeholder:text-roast-muted/80 transition-opacity duration-200 ${
                            isSearchCompact
                                ? 'pointer-events-none opacity-0'
                                : 'opacity-100'
                        }`}
                    />

                    {searchQuery && !isSearchCompact && (
                        <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={handleClearSearch}
                            aria-label="Clear search"
                            className="mr-2 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-blush-oat/70 text-xs font-bold text-espresso-brown transition-colors hover:bg-dusty-rose hover:text-white dark:bg-roast-bg dark:text-milk"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            {/* Rail (Mobile) / Sidebar (Desktop) + All Categories Shown Together */}
            <div className="mx-auto flex max-w-[1360px] items-start border-t border-blush-oat/60 dark:border-roast-border/60">
                <aside
                    ref={asideRef}
                    aria-label="Menu categories"
                    style={{
                        top: `${headerHeight}px`,
                        maxHeight: `calc(100dvh - ${headerHeight}px)`,
                    }}
                    className="no-scrollbar sticky z-20 flex w-[88px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-blush-oat/60 bg-white/70 py-3 backdrop-blur-sm sm:w-[100px] lg:w-64 lg:gap-1.5 lg:border-r-0 lg:bg-transparent lg:px-6 lg:py-10 lg:backdrop-blur-none dark:border-roast-border/60 dark:bg-roast-surface/45 lg:dark:bg-transparent"
                >
                    <p className="mb-2 hidden px-3 text-xs font-extrabold uppercase tracking-[0.16em] text-dusty-rose lg:block">
                        Categories
                    </p>

                    {railItems.map(({ slug, name }) => {
                        const isActive = activeSlug === slug;
                        const count =
                            slug === 'all'
                                ? products.length
                                : products.filter((p) => p.category === name).length;

                        return (
                            <button
                                key={slug}
                                ref={registerNavButtonRef(slug)}
                                type="button"
                                aria-current={isActive ? 'true' : undefined}
                                onClick={() => handleSelectCategory(slug)}
                                className={`group relative flex w-full cursor-pointer flex-col items-center gap-1.5 px-1.5 py-3 text-center transition-all duration-200 active:scale-95 lg:flex-row lg:gap-3 lg:rounded-2xl lg:px-3.5 lg:py-3 lg:text-left ${
                                    isActive
                                        ? 'bg-blush-oat/55 text-espresso-brown lg:bg-espresso-brown lg:text-milk lg:shadow-md dark:bg-roast-surface dark:text-milk lg:dark:bg-blush-oat lg:dark:text-espresso-brown'
                                        : 'text-cocoa-taupe hover:bg-blush-oat/35 hover:text-espresso-brown dark:text-roast-muted dark:hover:bg-roast-surface/60 dark:hover:text-milk'
                                }`}
                            >
                                <span
                                    className={`absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-dusty-rose transition-all duration-200 lg:hidden ${
                                        isActive
                                            ? 'scale-y-100 opacity-100'
                                            : 'scale-y-0 opacity-0'
                                    }`}
                                />

                                <span
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                        isActive
                                            ? 'bg-dusty-rose/20 lg:bg-white/15 dark:lg:bg-espresso-brown/10'
                                            : 'bg-blush-oat/45 group-hover:bg-blush-oat/80 dark:bg-roast-bg/70 dark:group-hover:bg-roast-surface'
                                    }`}
                                >
                                    <CategoryIcon slug={slug} isActive={isActive} />
                                </span>

                                <span className="line-clamp-2 text-[11px] font-bold leading-tight lg:flex-1 lg:text-[15px] lg:font-semibold">
                                    {name}
                                </span>

                                <span
                                    className={`hidden text-xs font-bold tabular-nums lg:inline ${
                                        isActive
                                            ? 'opacity-80'
                                            : 'text-cocoa-taupe/70 dark:text-roast-muted'
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </aside>

                <main className="min-w-0 flex-1 px-3 py-6 sm:px-6 sm:py-8 lg:px-12 lg:py-12">
                    {visibleSections.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-blush-oat px-6 py-20 text-center dark:border-roast-border">
                            <p className="text-lg font-bold text-espresso-brown dark:text-milk">
                                No items match &ldquo;{searchQuery}&rdquo;
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    handleSelectCategory('all');
                                }}
                                className="mt-5 cursor-pointer rounded-full bg-espresso-brown px-6 py-2.5 text-sm font-bold text-milk transition-all hover:bg-dusty-rose active:scale-95 dark:bg-blush-oat dark:text-espresso-brown"
                            >
                                Reset filters
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-12 lg:space-y-16">
                            {visibleSections.map((section) => {
                                const isFocused = highlightedSlug === section.slug;
                                return (
                                    <section
                                        key={section.slug}
                                        id={`category-${section.slug}`}
                                        ref={registerSectionRef(section.slug)}
                                    >
                                        {/* Flat divider — no rounded-xl curving the ends! */}
                                        <div
                                            className={`mb-6 flex items-baseline justify-between gap-3 border-b border-blush-oat pb-3 sm:mb-8 sm:pb-4 dark:border-roast-border ${
                                                isFocused ? 'animate-section-sweep' : ''
                                            }`}
                                        >
                                            <h2 className="flex items-center gap-3 text-xl font-extrabold text-espresso-brown sm:text-2xl lg:text-3xl dark:text-milk">
                                                <span className="h-6 w-1 rounded-full bg-dusty-rose" />
                                                {section.name}
                                            </h2>
                                            <span className="text-xs font-semibold tabular-nums text-cocoa-taupe sm:text-sm dark:text-roast-muted">
                                                {section.items.length}{' '}
                                                {section.items.length === 1 ? 'item' : 'items'}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-10 xl:grid-cols-4">
                                            {section.items.map((product, index) => (
                                                <MinimalProductCard
                                                    key={product.id}
                                                    product={product}
                                                    index={index}
                                                    onOpenModal={setSelectedProduct}
                                                />
                                            ))}
                                        </div>
                                    </section>
                                );
                            })}
                        </div>
                    )}
                </main>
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