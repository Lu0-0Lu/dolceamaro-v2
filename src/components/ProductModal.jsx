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
            className={`${isDark ? 'dark' : ''} fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6`}
        >
            {/* Flex-col shell: scrollable body + pinned bottom action bar */}
            <div className="animate-modal-pop relative flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-blush-oat bg-white shadow-2xl dark:border-roast-border dark:bg-roast-surface">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="absolute right-4 top-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-blush-oat/80 bg-milk/95 text-base font-bold text-espresso-brown shadow-sm transition-all duration-150 hover:bg-dusty-rose hover:text-white active:scale-90 dark:border-roast-border dark:bg-roast-bg/95 dark:text-milk dark:hover:bg-dusty-rose dark:hover:text-white"
                >
                    ✕
                </button>

                {/* Scrollable Body */}
                <div ref={scrollBodyRef} className="flex-1 overflow-y-auto overscroll-contain">
                    <div
                        key={product.id}
                        className="animate-panel-slide grid grid-cols-1 md:grid-cols-2"
                    >
                        {/* Image Showcase (centered on mobile, spacious on desktop) */}
                        <div className="flex items-center justify-center bg-blush-oat/45 px-6 py-8 sm:p-10 md:min-h-[420px] dark:bg-roast-bg">
                            <div className="mx-auto flex aspect-square w-48 items-center justify-center rounded-full bg-milk/95 p-5 shadow-xs ring-1 ring-espresso-brown/5 sm:w-64 md:w-80 dark:bg-roast-surface/80 dark:ring-white/5">
                                <ImageWithFallback
                                    src={product.image}
                                    alt={product.name}
                                    className="product-cutout-shadow h-full w-full object-contain transition-transform duration-300 hover:scale-105"
                                />
                            </div>
                        </div>

                        {/* Product Details & Option Selector */}
                        <div className="flex flex-col justify-center px-6 py-6 text-center sm:p-10 md:text-left">
                            <span className="text-xs font-bold uppercase tracking-[0.14em] text-dusty-rose">
                                {product.category}
                            </span>
                            <h2
                                id="product-modal-title"
                                className="mt-2 text-2xl font-extrabold leading-tight text-espresso-brown sm:text-3xl lg:text-4xl dark:text-milk"
                            >
                                {product.name}
                            </h2>
                            {product.description && (
                                <p className="mt-3 text-sm leading-relaxed text-cocoa-taupe sm:text-base dark:text-roast-muted">
                                    {product.description}
                                </p>
                            )}

                            <div className="mt-7">
                                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-cocoa-taupe sm:text-sm dark:text-roast-muted">
                                    {product.optionLabel || 'Options'}
                                </p>
                                <div className="flex flex-wrap justify-center gap-2.5 md:justify-start">
                                    {options.map((opt, idx) => {
                                        const active = idx === selectedIndex;
                                        return (
                                            <button
                                                key={opt.label}
                                                type="button"
                                                onClick={() => setSelectedIndex(idx)}
                                                className={`cursor-pointer rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-150 active:scale-95 ${
                                                    active
                                                        ? 'animate-quick-pop border-espresso-brown bg-espresso-brown text-milk shadow-xs dark:border-blush-oat dark:bg-blush-oat dark:text-espresso-brown'
                                                        : 'border-blush-oat bg-milk text-espresso-brown hover:border-dusty-rose dark:border-roast-border dark:bg-roast-bg dark:text-milk dark:hover:border-dusty-rose'
                                                }`}
                                            >
                                                {opt.label}
                                                {Number(opt.addonPrice) > 0 &&
                                                    ` (+${formatPrice(opt.addonPrice)})`}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Dynamic Pairing Suggestions */}
                    {suggestedProducts.length > 0 && (
                        <div className="border-t border-blush-oat bg-milk/45 px-5 py-6 sm:px-10 sm:py-7 dark:border-roast-border dark:bg-roast-bg/50">
                            <div className="mb-4 flex items-center justify-between gap-2">
                                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-cocoa-taupe sm:text-sm dark:text-roast-muted">
                                    Pairs well with
                                </h3>
                                <span className="text-[11px] text-cocoa-taupe sm:text-xs dark:text-roast-muted">
                                    Tap to view or quick-add
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                                {suggestedProducts.map((item) => {
                                    const justAdded = addedSuggestionId === item.id;
                                    return (
                                        <article
                                            key={item.id}
                                            className="flex flex-col rounded-2xl border border-blush-oat bg-white p-3.5 transition-all duration-150 hover:border-dusty-rose dark:border-roast-border dark:bg-roast-surface dark:hover:border-dusty-rose"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => onSelectProduct?.(item)}
                                                className="flex flex-1 cursor-pointer items-center gap-3 text-left transition-transform duration-150 active:scale-[0.98] focus:outline-none"
                                            >
                                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-milk/80 p-2 dark:bg-roast-bg">
                                                    <ImageWithFallback
                                                        src={item.image}
                                                        alt={item.name}
                                                        className="h-full w-full object-contain"
                                                    />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-cocoa-taupe dark:text-roast-muted">
                                                        {item.category}
                                                    </p>
                                                    <p className="line-clamp-1 text-sm font-bold text-espresso-brown dark:text-milk">
                                                        {item.name}
                                                    </p>
                                                    <p className="mt-0.5 text-sm font-extrabold text-dusty-rose">
                                                        {formatPrice(item.price)}
                                                    </p>
                                                </div>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleQuickAddSuggestion(item)}
                                                className={`mt-3 w-full cursor-pointer rounded-full border px-3 py-2 text-xs font-bold transition-all duration-150 active:scale-95 ${
                                                    justAdded
                                                        ? 'animate-quick-pop border-espresso-brown bg-espresso-brown text-milk dark:border-blush-oat dark:bg-blush-oat dark:text-espresso-brown'
                                                        : 'border-blush-oat bg-milk text-espresso-brown hover:border-espresso-brown hover:bg-espresso-brown hover:text-milk dark:border-roast-border dark:bg-roast-bg dark:text-milk dark:hover:border-dusty-rose dark:hover:bg-blush-oat dark:hover:text-espresso-brown'
                                                }`}
                                            >
                                                {justAdded ? 'Added ✓' : '+ Add'}
                                            </button>
                                        </article>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Pinned Bottom Action Bar (never clips on mobile) */}
                <div className="shrink-0 border-t border-blush-oat bg-white px-5 py-4 sm:px-8 sm:py-5 dark:border-roast-border dark:bg-roast-surface">
                    <div className="flex items-center justify-between gap-3 sm:gap-5">
                        <div className="flex items-center gap-1 rounded-full border border-blush-oat bg-milk px-2 py-1.5 sm:gap-2 sm:px-3 dark:border-roast-border dark:bg-roast-bg">
                            <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-lg font-bold text-espresso-brown transition-all hover:bg-blush-oat active:scale-90 dark:text-milk dark:hover:bg-roast-surface"
                            >
                                &minus;
                            </button>
                            <span
                                key={quantity}
                                className="animate-quick-pop min-w-[2rem] text-center text-base font-extrabold text-espresso-brown dark:text-milk"
                            >
                                {quantity}
                            </span>
                            <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => setQuantity((q) => q + 1)}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-lg font-bold text-espresso-brown transition-all hover:bg-blush-oat active:scale-90 dark:text-milk dark:hover:bg-roast-surface"
                            >
                                +
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={handleAddToCart}
                            className="flex-1 cursor-pointer rounded-full bg-espresso-brown px-5 py-3.5 text-sm font-extrabold text-milk shadow-md transition-all duration-150 hover:bg-dusty-rose active:scale-[0.97] sm:flex-none sm:px-10 sm:text-base dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                        >
                            Add &middot; {formatPrice(totalPrice)}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};