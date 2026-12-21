import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '@/contexts/CartContext';
import { useThemeContext } from '@/contexts/ThemeContext';
import { CART_ACTIONS } from '@/reducers/cartReducer';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { formatPrice } from '@/utils/catalogHelpers';

const PAIRING_PRIORITY = {
    Coffee: ['Sweets & Bread', 'Pastas'],
    'Sweets & Bread': ['Coffee', 'Pastas'],
    Pastas: ['Coffee', 'Sweets & Bread'],
};

export const getSuggestedProducts = (
    currentProduct,
    allProducts = [],
    cart = [],
    limit = 3
) => {
    if (!currentProduct || !allProducts.length) return [];

    const cartIds = new Set(cart.map((item) => item.id));
    const candidates = allProducts.filter((item) => item.id !== currentProduct.id);

    const sortByRelevance = (items) =>
        [...items].sort((a, b) => {
            const aInCart = cartIds.has(a.id) ? 1 : 0;
            const bInCart = cartIds.has(b.id) ? 1 : 0;
            if (aInCart !== bInCart) return aInCart - bInCart;

            const aFeatured = a.featured ? 1 : 0;
            const bFeatured = b.featured ? 1 : 0;
            return bFeatured - aFeatured;
        });

    const preferredCategories = PAIRING_PRIORITY[currentProduct.category] ?? [];
    const buckets = preferredCategories.map((cat) =>
        sortByRelevance(candidates.filter((item) => item.category === cat))
    );
    const fallback = sortByRelevance(
        candidates.filter((item) => !preferredCategories.includes(item.category))
    );

    const picked = [];
    const pickedIds = new Set();

    let addedInRound = true;
    let round = 0;
    while (picked.length < limit && addedInRound) {
        addedInRound = false;
        for (const bucket of buckets) {
            const next = bucket[round];
            if (next && !pickedIds.has(next.id)) {
                picked.push(next);
                pickedIds.add(next.id);
                addedInRound = true;
                if (picked.length >= limit) break;
            }
        }
        round += 1;
    }

    for (const item of fallback) {
        if (picked.length >= limit) break;
        if (!pickedIds.has(item.id)) {
            picked.push(item);
            pickedIds.add(item.id);
        }
    }

    return picked;
};

export const ProductModal = ({
    product,
    allProducts = [],
    onSelectProduct,
    onClose,
}) => {
    const { cart = [], dispatch } = useCart();
    const { theme } = useThemeContext();
    const isDark = theme === 'dark';

    const [selectedIndex, setSelectedIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [suggestedProducts, setSuggestedProducts] = useState([]);
    const [addedSuggestionId, setAddedSuggestionId] = useState(null);

    const cartRef = useRef(cart);
    const scrollBodyRef = useRef(null);
    const addedTimerRef = useRef(null);

    useEffect(() => {
        cartRef.current = cart;
    }, [cart]);

    useEffect(() => {
        return () => {
            if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (!product) {
            setSuggestedProducts([]);
            return;
        }
        setSelectedIndex(0);
        setQuantity(1);
        setAddedSuggestionId(null);
        setSuggestedProducts(
            getSuggestedProducts(product, allProducts, cartRef.current, 3)
        );
        scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, [product, allProducts]);

    useEffect(() => {
        if (!product) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleEsc);
        };
    }, [product, onClose]);

    if (!product) return null;

    const options = product.options?.length
        ? product.options
        : [{ label: 'Regular', addonPrice: 0 }];
    const hasAddons = options.some((opt) => Number(opt.addonPrice) > 0);
    const activeOption = options[selectedIndex] ?? options[0];
    const unitPrice = Number(product.price) + Number(activeOption.addonPrice || 0);
    const totalPrice = unitPrice * quantity;

    const handleAddToCart = () => {
        dispatch({
            type: CART_ACTIONS.ADD_ITEM,
            payload: {
                product,
                optionLabel: activeOption.label,
                addonPrice: Number(activeOption.addonPrice || 0),
                quantity,
            },
        });
        onClose();
    };

    const handleQuickAddSuggestion = (suggestedItem) => {
        const defaultOption = suggestedItem.options?.[0] ?? {
            label: 'Regular',
            addonPrice: 0,
        };

        dispatch({
            type: CART_ACTIONS.ADD_ITEM,
            payload: {
                product: suggestedItem,
                optionLabel: defaultOption.label,
                addonPrice: Number(defaultOption.addonPrice || 0),
                quantity: 1,
            },
        });

        setAddedSuggestionId(suggestedItem.id);
        if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
        addedTimerRef.current = setTimeout(() => {
            setAddedSuggestionId(null);
        }, 1200);
    };

    return createPortal(
        <div
            data-theme={theme}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            className={`${isDark ? 'dark' : ''} fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-5`}
        >
            {/* Compact single-column modal shell (matches mobile ergonomics & scales for extra option groups) */}
            <div className="animate-modal-pop relative flex max-h-[90dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-3xl border border-blush-oat bg-milk shadow-2xl sm:rounded-3xl dark:border-roast-border dark:bg-roast-surface">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="absolute right-4 top-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-blush-oat bg-white/85 text-sm font-bold text-espresso-brown transition-colors duration-150 hover:border-dusty-rose/60 hover:bg-blush-oat/70 active:scale-90 dark:border-roast-border dark:bg-roast-bg/90 dark:text-roast-muted dark:hover:border-dusty-rose/55 dark:hover:bg-dusty-rose/20 dark:hover:text-milk"
                >
                    &#10005;
                </button>

                {/* Scrollable Body */}
                <div
                    ref={scrollBodyRef}
                    className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-6 sm:px-7 sm:pb-6 sm:pt-7"
                >
                    <div key={product.id} className="animate-panel-slide space-y-5">
                        {/* Compact Horizontal Header: Thumbnail + Title + Live Unit Price */}
                        <div>
                            <div className="flex items-center gap-4 pr-10 sm:gap-5">
                                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center sm:h-28 sm:w-28">
                                    <div
                                        aria-hidden="true"
                                        className="product-depth-halo pointer-events-none absolute -inset-2 rounded-full"
                                    />
                                    <ImageWithFallback
                                        src={product.image}
                                        alt={product.name}
                                        className="product-cutout-shadow relative z-10 h-[92%] w-[92%] object-contain"
                                    />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-dusty-rose">
                                        {product.category}
                                    </span>
                                    <h2
                                        id="product-modal-title"
                                        className="mt-1 text-xl font-extrabold leading-tight text-espresso-brown sm:text-2xl dark:text-milk"
                                    >
                                        {product.name}
                                    </h2>
                                    <p className="mt-1.5 text-lg font-extrabold tabular-nums text-espresso-brown sm:text-xl dark:text-blush-oat">
                                        {formatPrice(unitPrice)}
                                    </p>
                                </div>
                            </div>

                            {product.description && (
                                <p className="mt-3.5 text-sm leading-relaxed text-cocoa-taupe dark:text-roast-muted">
                                    {product.description}
                                </p>
                            )}
                        </div>

                        {/* Stacked Option Section (add future groups like Serving Type, Size, or Sugar Level here) */}
                        <section className="border-t border-blush-oat/70 pt-5 dark:border-roast-border/80">
                            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-cocoa-taupe dark:text-roast-muted">
                                {product.optionLabel || 'Options'}
                            </p>

                            <div className="flex flex-wrap gap-2.5">
                                {options.map((opt, idx) => {
                                    const active = idx === selectedIndex;
                                    const addon = Number(opt.addonPrice || 0);
                                    return (
                                        <button
                                            key={opt.label}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setSelectedIndex(idx)}
                                            className={`flex min-w-[120px] flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border px-3.5 py-2.5 text-center transition-colors duration-150 active:scale-[0.97] ${
                                                active
                                                    ? 'border-dusty-rose/70 bg-blush-oat/80 text-espresso-brown ring-1 ring-dusty-rose/35 dark:border-dusty-rose/65 dark:bg-dusty-rose/20 dark:text-milk dark:ring-dusty-rose/30'
                                                    : 'border-blush-oat bg-white/75 text-cocoa-taupe hover:border-dusty-rose/50 hover:text-espresso-brown dark:border-roast-border dark:bg-roast-bg/65 dark:text-roast-muted dark:hover:border-dusty-rose/45 dark:hover:text-milk'
                                            }`}
                                        >
                                            <span className="text-sm font-semibold leading-snug">
                                                {opt.label}
                                            </span>
                                            {hasAddons && (
                                                <span className="mt-0.5 text-xs font-medium tabular-nums opacity-75">
                                                    {addon > 0
                                                        ? `+${formatPrice(addon)}`
                                                        : 'Included'}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Compact Pairing Rows (no truncated names) */}
                        {suggestedProducts.length > 0 && (
                            <section className="border-t border-blush-oat/70 pt-5 dark:border-roast-border/80">
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-cocoa-taupe dark:text-roast-muted">
                                        Pairs well with
                                    </h3>
                                    <span className="text-[11px] text-cocoa-taupe/80 dark:text-roast-muted/80">
                                        Tap to view or add
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    {suggestedProducts.map((item) => {
                                        const justAdded = addedSuggestionId === item.id;
                                        return (
                                            <article
                                                key={item.id}
                                                className="flex items-center gap-3 rounded-2xl border border-blush-oat/80 bg-white/70 p-2.5 transition-colors duration-150 hover:border-dusty-rose/55 dark:border-roast-border/80 dark:bg-roast-bg/55 dark:hover:border-dusty-rose/45"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => onSelectProduct?.(item)}
                                                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left transition-transform duration-150 active:scale-[0.99] focus:outline-none"
                                                >
                                                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                                                        <div
                                                            aria-hidden="true"
                                                            className="product-depth-halo pointer-events-none absolute -inset-1 rounded-full opacity-75"
                                                        />
                                                        <ImageWithFallback
                                                            src={item.image}
                                                            alt={item.name}
                                                            className="product-cutout-shadow relative z-10 h-full w-full object-contain"
                                                        />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-[10px] font-bold uppercase tracking-wider text-cocoa-taupe dark:text-roast-muted">
                                                            {item.category}
                                                        </p>
                                                        <p className="text-sm font-bold leading-snug text-espresso-brown dark:text-milk">
                                                            {item.name}
                                                        </p>
                                                        <p className="text-xs font-semibold tabular-nums text-dusty-rose">
                                                            {formatPrice(item.price)}
                                                        </p>
                                                    </div>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleQuickAddSuggestion(item)}
                                                    className={`h-8 shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition-colors duration-150 active:scale-95 ${
                                                        justAdded
                                                            ? 'animate-quick-pop border-dusty-rose/65 bg-dusty-rose/20 text-espresso-brown dark:text-blush-oat'
                                                            : 'border-blush-oat bg-milk text-espresso-brown hover:border-dusty-rose/60 hover:bg-blush-oat/75 dark:border-roast-border dark:bg-roast-surface dark:text-blush-oat dark:hover:border-dusty-rose/50 dark:hover:bg-dusty-rose/20 dark:hover:text-milk'
                                                    }`}
                                                >
                                                    {justAdded ? 'Added ✓' : '+ Add'}
                                                </button>
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>
                        )}
                    </div>
                </div>

                {/* Pinned Bottom Action Bar: stepper + full-width button side by side */}
                <div className="shrink-0 border-t border-blush-oat bg-white/85 px-5 py-4 backdrop-blur-xs sm:px-7 dark:border-roast-border dark:bg-roast-surface/95">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 shrink-0 items-center gap-1 rounded-full border border-blush-oat bg-milk px-1.5 dark:border-roast-border dark:bg-roast-bg">
                            <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-lg font-bold text-espresso-brown transition-colors hover:bg-blush-oat/70 active:scale-90 dark:text-milk dark:hover:bg-roast-surface"
                            >
                                &minus;
                            </button>
                            <span
                                key={quantity}
                                className="animate-quick-pop min-w-[2rem] text-center text-sm font-extrabold tabular-nums text-espresso-brown dark:text-milk"
                            >
                                {quantity}
                            </span>
                            <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => setQuantity((q) => q + 1)}
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-lg font-bold text-espresso-brown transition-colors hover:bg-blush-oat/70 active:scale-90 dark:text-milk dark:hover:bg-roast-surface"
                            >
                                +
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={handleAddToCart}
                            className="h-12 flex-1 cursor-pointer rounded-full bg-espresso-brown px-5 text-sm font-bold text-milk shadow-md transition-colors duration-150 hover:bg-dusty-rose active:scale-[0.98] sm:text-base dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                        >
                            Add to Cart &middot; {formatPrice(totalPrice)}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};