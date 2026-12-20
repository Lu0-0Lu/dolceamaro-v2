import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { useCart } from '@/contexts/CartContext';
import { CART_ACTIONS } from '@/reducers/cartReducer';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { Price } from '@/components/Price';
import { formatPrice } from '@/utils/catalogHelpers';

export const CartPage = () => {
    const { products } = useProducts();
    const { cart, dispatch, cartCount, cartTotal } = useCart();
    const [showClearWarning, setShowClearWarning] = useState(false);
    const [orderConfirmed, setOrderConfirmed] = useState(false);

    const handleQuantityChange = (cartKey, nextQty) => {
        dispatch({
            type: CART_ACTIONS.UPDATE_QTY,
            payload: { cartKey, quantity: nextQty },
        });
    };

    const handleOptionChange = (item, selectedLabel) => {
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
        dispatch({
            type: CART_ACTIONS.REMOVE_ITEM,
            payload: { cartKey },
        });
    };

    const handleConfirmClear = () => {
        dispatch({ type: CART_ACTIONS.CLEAR_CART });
        setShowClearWarning(false);
    };

    const handleCheckout = () => {
        dispatch({ type: CART_ACTIONS.CLEAR_CART });
        setShowClearWarning(false);
        setOrderConfirmed(true);
    };

    if (orderConfirmed) {
        return (
            <div className="bg-cafe-ambient min-h-[calc(100vh-80px)] px-6 py-20">
                <section className="animate-panel-slide mx-auto max-w-[700px] text-center">
                    <div className="rounded-3xl border border-blush-oat bg-white/90 p-10 shadow-sm backdrop-blur-xs dark:border-roast-border dark:bg-roast-surface/90">
                        <span className="inline-block rounded-full bg-dusty-rose px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-white">
                            Order Received
                        </span>
                        <h1 className="font-serif-brand mt-4 text-3xl font-bold italic text-espresso-brown sm:text-4xl dark:text-milk">
                            Grazie! Your order is being prepared.
                        </h1>
                        <p className="mt-3 text-cocoa-taupe dark:text-roast-muted">
                            We&apos;re brewing your coffee and plating your items fresh right now.
                        </p>
                        <Link
                            to="/menu"
                            className="mt-7 inline-block rounded-full bg-espresso-brown px-7 py-3 text-sm font-bold text-milk no-underline transition-all hover:bg-dusty-rose active:scale-95 dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                        >
                            Browse Menu Again
                        </Link>
                    </div>
                </section>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="bg-cafe-ambient min-h-[calc(100vh-80px)] px-6 py-20">
                <section className="animate-panel-slide mx-auto max-w-[700px] text-center">
                    <h1 className="font-serif-brand text-3xl font-bold italic text-espresso-brown sm:text-4xl dark:text-milk">
                        Your Cart is Empty
                    </h1>
                    <p className="mt-3 text-cocoa-taupe dark:text-roast-muted">
                        Explore our handcrafted coffee, pastries, and pastas to start an order.
                    </p>
                    <Link
                        to="/menu"
                        className="mt-7 inline-block rounded-full bg-espresso-brown px-7 py-3 text-sm font-bold text-milk no-underline transition-all hover:bg-dusty-rose active:scale-95 dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                    >
                        Explore the Menu
                    </Link>
                </section>
            </div>
        );
    }

    return (
        <div className="bg-cafe-ambient min-h-[calc(100vh-80px)]">
            <section className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:py-12">
                {/* Header + Clear Cart Trigger */}
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-blush-oat pb-5 dark:border-roast-border">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-dusty-rose">
                            Checkout Summary
                        </span>
                        <h1 className="font-serif-brand mt-1 text-3xl font-bold italic text-espresso-brown sm:text-4xl dark:text-milk">
                            Your Shopping Cart
                        </h1>
                        <p className="mt-1 text-sm tabular-nums text-cocoa-taupe dark:text-roast-muted">
                            {cartCount} {cartCount === 1 ? 'item' : 'items'} ready for checkout
                        </p>
                    </div>

                    {!showClearWarning && (
                        <button
                            type="button"
                            onClick={() => setShowClearWarning(true)}
                            className="cursor-pointer rounded-full border border-[#9e2a2b] bg-transparent px-4 py-2 text-sm font-bold text-[#9e2a2b] transition-all hover:bg-[#9e2a2b] hover:text-white active:scale-95 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-500 dark:hover:text-white"
                        >
                            Clear Cart
                        </button>
                    )}
                </div>

                {/* Inline Clear-Cart Warning Box */}
                {showClearWarning && (
                    <div className="animate-panel-slide mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e0a8a8] border-l-4 border-l-[#9e2a2b] bg-[#fdf2f2] px-5 py-4 text-espresso-brown dark:border-red-900/60 dark:border-l-red-500 dark:bg-red-950/30 dark:text-milk">
                        <p className="text-sm font-medium">
                            Are you sure you want to remove all items from your cart?
                        </p>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={handleConfirmClear}
                                className="cursor-pointer rounded-full bg-[#9e2a2b] px-4 py-1.5 text-sm font-bold text-white transition-all hover:bg-[#7d1f20] active:scale-95"
                            >
                                Yes, Clear All
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowClearWarning(false)}
                                className="cursor-pointer rounded-full border border-cocoa-taupe bg-white px-4 py-1.5 text-sm font-semibold text-espresso-brown transition-all hover:bg-blush-oat active:scale-95 dark:border-roast-border dark:bg-roast-surface dark:text-milk"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Cart Items Grid */}
                <div className="mb-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {cart.map((item, index) => {
                        const catalogProduct = products.find(
                            (p) => p.id === item.id
                        );
                        const availableOptions = catalogProduct?.options ?? [];
                        const cardDelay = `${Math.min(index * 24, 180)}ms`;

                        return (
                            <article
                                key={item.cartKey}
                                style={{ '--card-delay': cardDelay }}
                                className="animate-product-settle flex flex-col justify-between rounded-2xl border border-blush-oat bg-white/85 p-5 text-center backdrop-blur-xs transition-colors hover:border-dusty-rose/60 dark:border-roast-border dark:bg-roast-surface/85"
                            >
                                <div>
                                    <div className="mx-auto mb-4 flex h-[120px] w-[120px] items-center justify-center rounded-full bg-blush-oat/55 p-3 dark:bg-roast-bg">
                                        <ImageWithFallback
                                            src={item.image}
                                            alt={item.name}
                                            className="max-h-full max-w-full object-contain"
                                        />
                                    </div>

                                    <h2 className="text-base font-bold leading-snug text-espresso-brown dark:text-milk">
                                        {item.name}
                                    </h2>

                                    <p className="mt-1 inline-flex items-baseline gap-1 text-sm text-cocoa-taupe dark:text-roast-muted">
                                        <Price amount={item.unitPrice} className="font-semibold" />
                                        <span>each</span>
                                    </p>

                                    {availableOptions.length > 0 && (
                                        <div className="mt-4 text-left">
                                            <label
                                                htmlFor={`cart-opt-${item.cartKey}`}
                                                className="mb-1 block text-xs font-semibold text-cocoa-taupe dark:text-roast-muted"
                                            >
                                                {catalogProduct.optionLabel || 'Option'}
                                            </label>
                                            <select
                                                id={`cart-opt-${item.cartKey}`}
                                                name={`cartOpt_${item.cartKey}`}
                                                value={item.optionLabel}
                                                onChange={(e) =>
                                                    handleOptionChange(item, e.target.value)
                                                }
                                                className="w-full cursor-pointer rounded-xl border border-blush-oat bg-milk px-3 py-2 text-xs text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-bg dark:text-milk"
                                            >
                                                {availableOptions.map((opt) => (
                                                    <option key={opt.label} value={opt.label}>
                                                        {opt.label}
                                                        {Number(opt.addonPrice) > 0
                                                            ? ` (+${formatPrice(opt.addonPrice)})`
                                                            : ''}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-5 border-t border-blush-oat pt-4 dark:border-roast-border">
                                    <div className="flex items-center justify-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleQuantityChange(
                                                    item.cartKey,
                                                    item.quantity - 1
                                                )
                                            }
                                            aria-label={`Decrease quantity of ${item.name}`}
                                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-blush-oat bg-milk font-bold text-espresso-brown transition-all hover:border-dusty-rose hover:bg-dusty-rose hover:text-white active:scale-90 dark:border-roast-border dark:bg-roast-bg dark:text-milk"
                                        >
                                            &minus;
                                        </button>
                                        <span
                                            key={item.quantity}
                                            className="animate-quick-pop min-w-6 font-extrabold tabular-nums text-espresso-brown dark:text-milk"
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
                                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-blush-oat bg-milk font-bold text-espresso-brown transition-all hover:border-dusty-rose hover:bg-dusty-rose hover:text-white active:scale-90 dark:border-roast-border dark:bg-roast-bg dark:text-milk"
                                        >
                                            +
                                        </button>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-2 text-sm">
                                        <span className="inline-flex items-baseline gap-1 font-bold text-espresso-brown dark:text-milk">
                                            <span className="text-xs font-semibold text-cocoa-taupe dark:text-roast-muted">
                                                Subtotal:
                                            </span>
                                            <Price amount={item.unitPrice * item.quantity} />
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveItem(item.cartKey)}
                                            className="cursor-pointer bg-transparent text-xs font-semibold text-cocoa-taupe underline transition-colors hover:text-[#9e2a2b] dark:text-roast-muted dark:hover:text-red-400"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>

                {/* Bottom Summary Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-blush-oat pt-6 dark:border-roast-border">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-cocoa-taupe dark:text-roast-muted">
                            Order Total
                        </p>
                        <Price
                            amount={cartTotal}
                            className="mt-0.5 text-3xl font-extrabold text-espresso-brown dark:text-milk"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            to="/menu"
                            className="rounded-full border border-cocoa-taupe/70 px-6 py-2.5 text-sm font-semibold text-espresso-brown no-underline transition-all hover:border-espresso-brown hover:bg-blush-oat/60 active:scale-95 dark:border-roast-border dark:text-milk dark:hover:bg-roast-surface"
                        >
                            Continue Ordering
                        </Link>
                        <button
                            type="button"
                            onClick={handleCheckout}
                            className="cursor-pointer rounded-full bg-espresso-brown px-8 py-3 text-base font-bold text-milk shadow-md transition-all hover:bg-dusty-rose hover:text-white active:scale-95 dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                        >
                            Place Order
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
};