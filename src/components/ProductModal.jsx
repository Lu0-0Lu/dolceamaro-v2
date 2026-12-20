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

    // Round-robin across paired categories for a balanced upsell row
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
    const modalRef = useRef(null);
    const addedTimerRef = useRef(null);

    // Keep latest cart reference for the next product open without shifting cards mid-click
    useEffect(() => {
        cartRef.current = cart;
    }, [cart]);

    // Clear pending button feedback timer if modal unmounts
    useEffect(() => {
        return () => {
            if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
        };
    }, []);

    // Reset local selections and compute fresh pairings when opening or switching products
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
        modalRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, [product, allProducts]);

    // Lock background scrolling and handle Escape key close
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
            className={`${isDark ? 'dark' : ''} fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs sm:p-6`}
        >
            <div
                ref={modalRef}
                className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-blush-oat bg-white shadow-2xl transition-colors duration-200 dark:border-roast-border dark:bg-roast-surface"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-milk/90 text-base font-bold text-espresso-brown transition-colors hover:bg-dusty-rose hover:text-white dark:bg-roast-bg dark:text-milk dark:hover:bg-dusty-rose dark:hover:text-white"
                >
                    ✕
                </button>

                {/* Main Product Details */}
                <div className="grid grid-cols-1 md:grid-cols-2">
                    <div className="flex min-h-[260px] items-center justify-center bg-milk/70 p-8 sm:min-h-[320px] md:min-h-[420px] md:p-10 dark:bg-roast-bg">
                        <ImageWithFallback
                            src={product.image}
                            alt={product.name}
                            className="max-h-[240px] w-full object-contain sm:max-h-[300px] md:max-h-[350px]"
                        />
                    </div>

                    <div className="flex flex-col p-7 sm:p-10">
                        <span className="text-xs font-bold uppercase tracking-wider text-cocoa-taupe dark:text-roast-muted">
                            {product.category}
                        </span>
                        <h2
                            id="product-modal-title"
                            className="mt-1.5 pr-8 text-2xl font-bold leading-tight text-espresso-brown sm:text-3xl dark:text-milk"
                        >
                            {product.name}
                        </h2>
                        {product.description && (
                            <p className="mt-3 text-sm leading-relaxed text-cocoa-taupe sm:text-base dark:text-roast-muted">
                                {product.description}
                            </p>
                        )}

                        <div className="mt-7">
                            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-cocoa-taupe sm:text-sm dark:text-roast-muted">
                                {product.optionLabel || 'Options'}
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                                {options.map((opt, idx) => {
                                    const active = idx === selectedIndex;
                                    return (
                                        <button
                                            key={opt.label}
                                            type="button"
                                            onClick={() => setSelectedIndex(idx)}
                                            className={`cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                                                active
                                                    ? 'border-dusty-rose bg-dusty-rose text-white'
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

                        <div className="mt-auto flex items-center justify-between gap-4 pt-8">
                            <div className="flex items-center gap-2 rounded-lg border border-blush-oat px-2.5 py-1.5 dark:border-roast-border dark:bg-roast-bg">
                                <button
                                    type="button"
                                    aria-label="Decrease quantity"
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    className="cursor-pointer px-2.5 py-0.5 text-lg font-bold text-espresso-brown dark:text-milk"
                                >
                                    &minus;
                                </button>
                                <span className="min-w-[2rem] text-center text-base font-bold text-espresso-brown dark:text-milk">
                                    {quantity}
                                </span>
                                <button
                                    type="button"
                                    aria-label="Increase quantity"
                                    onClick={() => setQuantity((q) => q + 1)}
                                    className="cursor-pointer px-2.5 py-0.5 text-lg font-bold text-espresso-brown dark:text-milk"
                                >
                                    +
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={handleAddToCart}
                                className="flex-1 cursor-pointer rounded-lg bg-espresso-brown px-5 py-3 text-base font-bold text-milk transition-colors hover:bg-dusty-rose dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                            >
                                Add &middot; {formatPrice(totalPrice)}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Dynamic Pairing Suggestions */}
                {suggestedProducts.length > 0 && (
                    <div className="border-t border-blush-oat bg-milk/50 px-7 py-6 sm:px-10 dark:border-roast-border dark:bg-roast-bg/60">
                        <div className="mb-3.5 flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-cocoa-taupe dark:text-roast-muted">
                                Pairs well with
                            </h3>
                            <span className="text-[11px] text-cocoa-taupe dark:text-roast-muted">
                                Tap an item to view or quick-add
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {suggestedProducts.map((item) => {
                                const justAdded = addedSuggestionId === item.id;
                                return (
                                    <article
                                        key={item.id}
                                        className="flex flex-col rounded-xl border border-blush-oat bg-white p-3 transition-colors hover:border-dusty-rose dark:border-roast-border dark:bg-roast-surface dark:hover:border-dusty-rose"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => onSelectProduct?.(item)}
                                            className="flex flex-1 cursor-pointer items-center gap-3 text-left focus:outline-none"
                                        >
                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-milk/70 p-1.5 dark:bg-roast-bg">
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
                                                <p className="line-clamp-1 text-xs font-bold text-espresso-brown dark:text-milk">
                                                    {item.name}
                                                </p>
                                                <p className="mt-0.5 text-xs font-extrabold text-dusty-rose">
                                                    {formatPrice(item.price)}
                                                </p>
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleQuickAddSuggestion(item)}
                                            className={`mt-2.5 w-full cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                                                justAdded
                                                    ? 'border-dusty-rose bg-dusty-rose text-white'
                                                    : 'border-blush-oat bg-milk text-espresso-brown hover:border-dusty-rose hover:bg-espresso-brown hover:text-milk dark:border-roast-border dark:bg-roast-bg dark:text-milk dark:hover:border-dusty-rose dark:hover:bg-blush-oat dark:hover:text-espresso-brown'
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
        </div>,
        document.body
    );
};  