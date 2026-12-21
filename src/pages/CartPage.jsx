import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { useCart } from '@/contexts/CartContext';
import { CART_ACTIONS } from '@/reducers/cartReducer';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { Price } from '@/components/Price';
import { formatPrice } from '@/utils/catalogHelpers';

const CartOptionSelect = ({
    id,
    label,
    value,
    options,
    isOpen,
    onToggle,
    onClose,
    onSelect,
}) => {
    const containerRef = useRef(null);
    const activeOption = options.find((opt) => opt.label === value) ?? options[0];

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                onClose();
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    const formatOptionText = (opt) =>
        Number(opt.addonPrice) > 0
            ? `${opt.label} (+${formatPrice(opt.addonPrice)})`
            : opt.label;

    return (
        <div ref={containerRef} className="relative min-w-[180px] flex-1 sm:max-w-[260px]">
            <button
                id={id}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={`${label}: ${formatOptionText(activeOption)}`}
                onClick={onToggle}
                className={`flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 text-left text-xs font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose ${
                    isOpen
                        ? 'border-dusty-rose/70 bg-blush-oat/60 text-espresso-brown dark:border-dusty-rose/60 dark:bg-roast-bg dark:text-milk'
                        : 'border-blush-oat bg-milk text-espresso-brown hover:border-dusty-rose/55 dark:border-roast-border dark:bg-roast-bg/85 dark:text-blush-oat dark:hover:border-dusty-rose/50 dark:hover:text-milk'
                }`}
            >
                <span className="truncate">{formatOptionText(activeOption)}</span>
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 shrink-0 text-cocoa-taupe transition-transform duration-200 dark:text-roast-muted ${
                        isOpen ? 'rotate-180' : ''
                    }`}
                >
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>

            {isOpen && (
                <ul
                    role="listbox"
                    aria-label={label}
                    className="animate-panel-slide absolute left-0 right-0 z-30 mt-1.5 max-h-56 overflow-y-auto rounded-2xl border border-blush-oat bg-milk p-1.5 shadow-xl dark:border-roast-border dark:bg-roast-surface"
                >
                    {options.map((opt) => {
                        const isSelected = opt.label === value;
                        const addon = Number(opt.addonPrice || 0);

                        return (
                            <li key={opt.label} role="none">
                                <button
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => onSelect(opt.label)}
                                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors duration-150 ${
                                        isSelected
                                            ? 'bg-blush-oat/80 font-bold text-espresso-brown dark:bg-dusty-rose/20 dark:text-milk'
                                            : 'font-medium text-cocoa-taupe hover:bg-blush-oat/45 hover:text-espresso-brown dark:text-roast-muted dark:hover:bg-roast-bg/80 dark:hover:text-milk'
                                    }`}
                                >
                                    <span className="truncate">{opt.label}</span>
                                    <span className="shrink-0 tabular-nums opacity-75">
                                        {addon > 0 ? `+${formatPrice(addon)}` : 'Included'}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export const CartPage = () => {
    const { products } = useProducts();
    const { cart, dispatch, cartCount, cartTotal } = useCart();
    const [confirmingClear, setConfirmingClear] = useState(false);
    const [orderConfirmed, setOrderConfirmed] = useState(false);
    const [openOptionKey, setOpenOptionKey] = useState(null);

    const handleQuantityChange = (cartKey, nextQty) => {
        dispatch({
            type: CART_ACTIONS.UPDATE_QTY,
            payload: { cartKey, quantity: nextQty },
        });
    };

    const handleOptionChange = (item, selectedLabel) => {
        setOpenOptionKey(null);
        const product = products.find((p) => p.id === item.id);
        const newOption = product?.options?.find(
            (opt) => opt.label === selectedLabel
        );

        if (!newOption) return;

        dispatch({
            type: CART_ACTIONS.UPDATE_OPTION,
            payload: { cartKey: item.cartKey, newOption },
        });
    };

    const handleRemoveItem = (cartKey) => {
        if (openOptionKey === cartKey) setOpenOptionKey(null);
        dispatch({
            type: CART_ACTIONS.REMOVE_ITEM,
            payload: { cartKey },
        });
    };

    const handleConfirmClear = () => {
        setOpenOptionKey(null);
        dispatch({ type: CART_ACTIONS.CLEAR_CART });
        setConfirmingClear(false);
    };

    const handleCheckout = () => {
        setOpenOptionKey(null);
        dispatch({ type: CART_ACTIONS.CLEAR_CART });
        setConfirmingClear(false);
        setOrderConfirmed(true);
    };

    if (orderConfirmed) {
        return (
            <div className="bg-cafe-ambient flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-14 sm:px-6">
                <section className="animate-panel-slide w-full max-w-[520px] rounded-3xl border border-blush-oat bg-milk/90 p-8 text-center shadow-sm backdrop-blur-xs sm:p-10 dark:border-roast-border dark:bg-roast-surface/90">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-dusty-rose/20 text-espresso-brown ring-1 ring-dusty-rose/35 dark:text-blush-oat">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            className="h-7 w-7"
                        >
                            <path d="M20 6L9 17l-5-5" />
                        </svg>
                    </div>
                    <span className="mt-5 inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-dusty-rose">
                        Order Received
                    </span>
                    <h1 className="font-serif-brand mt-1.5 text-3xl font-bold italic text-espresso-brown sm:text-4xl dark:text-milk">
                        Grazie! Your order is being prepared.
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-cocoa-taupe sm:text-base dark:text-roast-muted">
                        We&apos;re brewing your coffee and plating your items fresh right now.
                    </p>
                    <Link
                        to="/menu"
                        className="mt-7 inline-flex h-11 items-center rounded-full bg-espresso-brown px-7 text-sm font-bold text-milk no-underline transition-colors hover:bg-dusty-rose active:scale-95 dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                    >
                        Browse Menu Again
                    </Link>
                </section>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="bg-cafe-ambient flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-14 sm:px-6">
                <section className="animate-panel-slide w-full max-w-[460px] text-center">
                    <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                        <div
                            aria-hidden="true"
                            className="product-depth-halo pointer-events-none absolute -inset-3 rounded-full"
                        />
                        <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-blush-oat bg-milk/85 text-cocoa-taupe dark:border-roast-border dark:bg-roast-surface/85 dark:text-blush-oat">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                className="h-7 w-7"
                            >
                                <path d="M6 7h12l1 12H5L6 7Z" />
                                <path d="M9 7V5a3 3 0 0 1 6 0v2" />
                            </svg>
                        </div>
                    </div>
                    <h1 className="font-serif-brand mt-5 text-3xl font-bold italic text-espresso-brown sm:text-4xl dark:text-milk">
                        Your Cart is Empty
                    </h1>
                    <p className="mt-2.5 text-sm leading-relaxed text-cocoa-taupe sm:text-base dark:text-roast-muted">
                        Explore our handcrafted coffee, pastries, and pastas to start an order.
                    </p>
                    <Link
                        to="/menu"
                        className="mt-7 inline-flex h-11 items-center rounded-full bg-espresso-brown px-7 text-sm font-bold text-milk no-underline transition-colors hover:bg-dusty-rose active:scale-95 dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                    >
                        Explore the Menu
                    </Link>
                </section>
            </div>
        );
    }

    return (
        <div className="bg-cafe-ambient min-h-[calc(100vh-80px)]">
            <section className="mx-auto max-w-[1200px] px-4 py-9 sm:px-6 lg:px-10 lg:py-12">
                {/* Page Header with Inline Clear-Cart Swap (zero layout jump) */}
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-blush-oat pb-5 dark:border-roast-border">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-dusty-rose">
                            Checkout Summary
                        </span>
                        <h1 className="font-serif-brand mt-1 text-3xl font-bold italic text-espresso-brown sm:text-4xl dark:text-milk">
                            Your Shopping Cart
                        </h1>
                        <p className="mt-1 text-sm tabular-nums text-cocoa-taupe dark:text-roast-muted">
                            {cartCount} {cartCount === 1 ? 'item' : 'items'} in your bag
                        </p>
                    </div>

                    <div className="flex h-9 items-center">
                        {confirmingClear ? (
                            <div className="animate-panel-slide flex items-center gap-2 rounded-full border border-[#c98888]/50 bg-[#fdf2f2] py-1 pl-3.5 pr-1 dark:border-red-900/60 dark:bg-red-950/35">
                                <span className="text-xs font-semibold text-[#8c3234] dark:text-red-300">
                                    Clear all?
                                </span>
                                <button
                                    type="button"
                                    onClick={handleConfirmClear}
                                    className="cursor-pointer rounded-full bg-[#9e3b3d] px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-[#822d2f] active:scale-95"
                                >
                                    Clear
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setConfirmingClear(false)}
                                    className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold text-cocoa-taupe transition-colors hover:bg-blush-oat/60 hover:text-espresso-brown active:scale-95 dark:text-roast-muted dark:hover:bg-roast-surface dark:hover:text-milk"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => {
                                    setOpenOptionKey(null);
                                    setConfirmingClear(true);
                                }}
                                className="cursor-pointer rounded-full border border-blush-oat bg-white/45 px-4 py-1.5 text-xs font-semibold text-cocoa-taupe transition-colors hover:border-[#b85a5c]/55 hover:bg-[#b85a5c]/10 hover:text-[#963638] active:scale-95 dark:border-roast-border dark:bg-roast-surface/75 dark:text-roast-muted dark:hover:border-red-400/50 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                            >
                                Clear cart
                            </button>
                        )}
                    </div>
                </div>

                {/* Two-Column Checkout Grid: Item Rows + Sticky Order Summary */}
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
                    {/* Left Column: Compact Horizontal Cart Rows */}
                    <div className="space-y-3.5">
                        {cart.map((item, index) => {
                            const catalogProduct = products.find(
                                (p) => p.id === item.id
                            );
                            const availableOptions = catalogProduct?.options ?? [];
                            const isMenuOpen = openOptionKey === item.cartKey;
                            const cardDelay = `${Math.min(index * 24, 160)}ms`;

                            return (
                                <article
                                    key={item.cartKey}
                                    style={{ '--card-delay': cardDelay }}
                                    className={`animate-product-settle relative flex gap-3.5 rounded-2xl border border-blush-oat/90 bg-white/75 p-4 backdrop-blur-xs transition-colors sm:gap-5 sm:p-5 dark:border-roast-border dark:bg-roast-surface/80 ${
                                        isMenuOpen
                                            ? 'z-20 border-dusty-rose/60'
                                            : 'z-0 hover:border-dusty-rose/45'
                                    }`}
                                >
                                    {/* Soft-Halo Thumbnail */}
                                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center self-start sm:h-24 sm:w-24 sm:self-center">
                                        <div
                                            aria-hidden="true"
                                            className="product-depth-halo pointer-events-none absolute -inset-2 rounded-full opacity-85"
                                        />
                                        <ImageWithFallback
                                            src={item.image}
                                            alt={item.name}
                                            className="product-cutout-shadow relative z-10 h-[92%] w-[92%] object-contain"
                                        />
                                    </div>

                                    {/* Details + Controls */}
                                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3.5">
                                        {/* Row Top: Title + Unit Price + Inline Remove Icon */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                {item.category && (
                                                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-dusty-rose">
                                                        {item.category}
                                                    </span>
                                                )}
                                                <h2 className="mt-0.5 text-base font-bold leading-snug text-espresso-brown sm:text-lg dark:text-milk">
                                                    {item.name}
                                                </h2>
                                                <p className="mt-0.5 inline-flex items-baseline gap-1 text-xs text-cocoa-taupe sm:text-sm dark:text-roast-muted">
                                                    <Price
                                                        amount={item.unitPrice}
                                                        className="font-semibold"
                                                    />
                                                    <span>each</span>
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleRemoveItem(item.cartKey)}
                                                aria-label={`Remove ${item.name}`}
                                                title={`Remove ${item.name}`}
                                                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-cocoa-taupe/80 transition-colors hover:bg-[#b85a5c]/10 hover:text-[#963638] active:scale-90 dark:text-roast-muted dark:hover:bg-red-500/15 dark:hover:text-red-300"
                                            >
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    aria-hidden="true"
                                                    className="h-4 w-4"
                                                >
                                                    <path d="M3 6h18" />
                                                    <path d="M8 6V4h8v2" />
                                                    <path d="M19 6l-1 14H6L5 6" />
                                                    <path d="M10 11v6M14 11v6" />
                                                </svg>
                                            </button>
                                        </div>

                                        {/* Row Bottom: Custom Option Dropdown + Stepper + Line Subtotal */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-blush-oat/65 pt-3 dark:border-roast-border/75">
                                            {availableOptions.length > 0 ? (
                                                <CartOptionSelect
                                                    id={`cart-opt-${item.cartKey}`}
                                                    label={catalogProduct.optionLabel || 'Option'}
                                                    value={item.optionLabel}
                                                    options={availableOptions}
                                                    isOpen={isMenuOpen}
                                                    onToggle={() =>
                                                        setOpenOptionKey((prev) =>
                                                            prev === item.cartKey
                                                                ? null
                                                                : item.cartKey
                                                        )
                                                    }
                                                    onClose={() => setOpenOptionKey(null)}
                                                    onSelect={(label) =>
                                                        handleOptionChange(item, label)
                                                    }
                                                />
                                            ) : (
                                                <span className="text-xs font-medium text-cocoa-taupe dark:text-roast-muted">
                                                    {item.optionLabel}
                                                </span>
                                            )}

                                            <div className="flex items-center gap-4">
                                                <div className="flex h-9 items-center gap-1 rounded-full border border-blush-oat bg-milk px-1 dark:border-roast-border dark:bg-roast-bg">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleQuantityChange(
                                                                item.cartKey,
                                                                item.quantity - 1
                                                            )
                                                        }
                                                        aria-label={`Decrease quantity of ${item.name}`}
                                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-espresso-brown transition-colors hover:bg-blush-oat/75 active:scale-90 dark:text-milk dark:hover:bg-roast-surface"
                                                    >
                                                        &minus;
                                                    </button>
                                                    <span
                                                        key={item.quantity}
                                                        className="animate-quick-pop min-w-5 text-center text-xs font-extrabold tabular-nums text-espresso-brown sm:text-sm dark:text-milk"
                                                    >
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleQuantityChange(
                                                                item.cartKey,
                                                                item.quantity + 1
                                                            )
                                                        }
                                                        aria-label={`Increase quantity of ${item.name}`}
                                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-espresso-brown transition-colors hover:bg-blush-oat/75 active:scale-90 dark:text-milk dark:hover:bg-roast-surface"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <Price
                                                    amount={item.unitPrice * item.quantity}
                                                    className="min-w-[68px] text-right text-sm font-extrabold tabular-nums text-espresso-brown sm:text-base dark:text-milk"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    {/* Right Column: Sticky Order Summary Card */}
                    <aside className="rounded-3xl border border-blush-oat bg-white/80 p-6 backdrop-blur-xs lg:sticky lg:top-28 dark:border-roast-border dark:bg-roast-surface/85">
                        <h2 className="font-serif-brand text-2xl font-bold italic text-espresso-brown dark:text-milk">
                            Order Summary
                        </h2>

                        <div className="mt-5 space-y-3 border-b border-blush-oat/75 pb-5 text-sm dark:border-roast-border">
                            <div className="flex items-center justify-between text-cocoa-taupe dark:text-roast-muted">
                                <span>
                                    Items ({cartCount})
                                </span>
                                <Price
                                    amount={cartTotal}
                                    className="font-semibold tabular-nums text-espresso-brown dark:text-milk"
                                />
                            </div>
                        </div>

                        <div className="mt-5 flex items-baseline justify-between gap-2">
                            <span className="text-sm font-bold uppercase tracking-[0.12em] text-cocoa-taupe dark:text-roast-muted">
                                Total
                            </span>
                            <Price
                                amount={cartTotal}
                                className="text-2xl font-extrabold tabular-nums text-espresso-brown sm:text-3xl dark:text-milk"
                            />
                        </div>

                        <div className="mt-6 flex flex-col gap-2.5">
                            <button
                                type="button"
                                onClick={handleCheckout}
                                className="h-12 w-full cursor-pointer rounded-full bg-espresso-brown px-6 text-sm font-bold text-milk shadow-md transition-colors hover:bg-dusty-rose active:scale-[0.98] sm:text-base dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                            >
                                Place Order
                            </button>
                            <Link
                                to="/menu"
                                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-blush-oat bg-white/45 px-5 text-sm font-semibold text-cocoa-taupe no-underline transition-colors hover:border-dusty-rose/55 hover:bg-blush-oat/70 hover:text-espresso-brown active:scale-[0.98] dark:border-roast-border dark:bg-roast-bg/60 dark:text-blush-oat dark:hover:border-dusty-rose/50 dark:hover:bg-dusty-rose/20 dark:hover:text-milk"
                            >
                                Continue Ordering
                            </Link>
                        </div>
                    </aside>
                </div>
            </section>
        </div>
    );
};