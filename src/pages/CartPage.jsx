import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { useCart } from '@/contexts/CartContext';
import { CART_ACTIONS } from '@/reducers/cartReducer';
import { ImageWithFallback } from '@/components/ImageWithFallback';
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
            (opt) => opt.label == selectedLabel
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
            <section className="mx-auto max-w-[700px] px-6 py-16 text-center">
                <div className="rounded-xl border border-blush-oat bg-white p-8 shadow-sm dark:border-roast-border dark:bg-roast-surface">
                    <span className="inline-block rounded-full bg-dusty-rose px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                        Order Received
                    </span>
                    <h1 className="mt-4 text-3xl font-bold text-espresso-brown dark:text-milk">
                        Grazie! Your order is being prepared.
                    </h1>
                    <p className="mt-2 text-cocoa-taupe dark:text-roast-muted">
                        We&apos;re brewing your coffee and plating your items fresh right now.
                    </p>
                    <Link
                        to="/"
                        className="mt-6 inline-block rounded-lg bg-espresso-brown px-6 py-2.5 text-sm font-bold text-milk no-underline transition-colors hover:bg-dusty-rose dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                    >
                        Browse Menu Again
                    </Link>
                </div>
            </section>
        );
    }

    if (cart.length === 0) {
        return (
            <section className="mx-auto max-w-[700px] px-6 py-16 text-center">
                <h1 className="text-3xl font-bold text-espresso-brown dark:text-milk">
                    Your Cart is Empty
                </h1>
                <p className="mt-2 text-cocoa-taupe dark:text-roast-muted">
                    Explore our handcrafted coffee, pastries, and pastas to start an order.
                </p>
                <Link
                    to="/"
                    className="mt-6 inline-block rounded-lg bg-espresso-brown px-6 py-2.5 text-sm font-bold text-milk no-underline transition-colors hover:bg-dusty-rose dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                >
                    Explore the Menu
                </Link>
            </section>
        );
    }

    return (
        <section className="mx-auto max-w-[1000px] px-6 py-10">
            {/* Header + Clear Cart Trigger */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b-2 border-blush-oat pb-4 dark:border-roast-border">
                <div>
                    <h1 className="text-2xl font-bold text-espresso-brown dark:text-milk">
                        Your Shopping Cart
                    </h1>
                    <p className="text-sm text-cocoa-taupe dark:text-roast-muted">
                        {cartCount} {cartCount === 1 ? 'item' : 'items'} ready for checkout
                    </p>
                </div>

                {!showClearWarning && (
                    <button
                        type="button"
                        onClick={() => setShowClearWarning(true)}
                        className="cursor-pointer rounded-md border border-[#9e2a2b] bg-transparent px-3.5 py-1.5 text-sm font-bold text-[#9e2a2b] transition-colors hover:bg-[#9e2a2b] hover:text-white dark:border-red-400 dark:text-red-400 dark:hover:bg-red-500 dark:hover:text-white"
                    >
                        Clear Cart
                    </button>
                )}
            </div>

            {/* Inline Clear-Cart Warning Box */}
            {showClearWarning && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#e0a8a8] border-l-4 border-l-[#9e2a2b] bg-[#fdf2f2] px-5 py-4 text-espresso-brown dark:border-red-900/60 dark:border-l-red-500 dark:bg-red-950/30 dark:text-milk">
                    <p className="text-sm font-medium">
                        Are you sure you want to remove all items from your cart?
                    </p>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={handleConfirmClear}
                            className="cursor-pointer rounded-md bg-[#9e2a2b] px-4 py-1.5 text-sm font-bold text-white transition-colors hover:bg-[#7d1f20]"
                        >
                            Yes, Clear All
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowClearWarning(false)}
                            className="cursor-pointer rounded-md border border-cocoa-taupe bg-white px-4 py-1.5 text-sm font-semibold text-espresso-brown transition-colors hover:bg-blush-oat dark:border-roast-border dark:bg-roast-surface dark:text-milk"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Cart Items Grid */}
            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {cart.map((item) => {
                    const catalogProduct = products.find(
                        (p) => p.id === item.id
                    );
                    const availableOptions = catalogProduct?.options ?? [];

                    return (
                        <article
                            key={item.cartKey}
                            className="flex flex-col justify-between rounded-xl border border-blush-oat bg-white p-4 text-center dark:border-roast-border dark:bg-roast-surface"
                        >
                            <div>
                                <div className="mb-3 flex h-[110px] items-center justify-center rounded-lg bg-milk p-2 dark:bg-roast-bg">
                                    <ImageWithFallback
                                        src={item.image}
                                        alt={item.name}
                                        className="max-h-full max-w-full object-contain"
                                    />
                                </div>

                                <h2 className="text-base font-bold text-espresso-brown dark:text-milk">
                                    {item.name}
                                </h2>

                                <p className="mt-1 text-sm text-cocoa-taupe dark:text-roast-muted">
                                    {formatPrice(item.unitPrice)} each
                                </p>

                                {availableOptions.length > 0 && (
                                    <div className="mt-3 text-left">
                                        <label
                                            htmlFor={`cart-opt-${item.cartKey}`}
                                            className="mb-1 block text-xs font-semibold text-cocoa-taupe dark:text-roast-muted"
                                        >
                                            {catalogProduct.optionLabel || 'Option'}
                                        </label>
                                        <select
                                            id={`cart-opt-${item.cartKey}`}
                                            value={item.optionLabel}
                                            onChange={(e) =>
                                                handleOptionChange(item, e.target.value)
                                            }
                                            className="w-full rounded-md border border-blush-oat bg-milk px-2 py-1.5 text-xs text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-bg dark:text-milk"
                                        >
                                            {availableOptions.map((opt) => (
                                                <option key={opt.label} value={opt.label}>
                                                    {opt.label}
                                                    {opt.addonPrice > 0
                                                        ? ` (+${formatPrice(opt.addonPrice)})`
                                                        : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 border-t border-blush-oat pt-3 dark:border-roast-border">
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
                                        className="h-7 w-7 cursor-pointer rounded border border-dusty-rose bg-blush-oat font-bold text-espresso-brown transition-colors hover:bg-dusty-rose hover:text-white dark:border-roast-border dark:bg-roast-bg dark:text-milk"
                                    >
                                        &minus;
                                    </button>
                                    <span className="min-w-6 font-bold text-espresso-brown dark:text-milk">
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
                                        className="h-7 w-7 cursor-pointer rounded border border-dusty-rose bg-blush-oat font-bold text-espresso-brown transition-colors hover:bg-dusty-rose hover:text-white dark:border-roast-border dark:bg-roast-bg dark:text-milk"
                                    >
                                        +
                                    </button>
                                </div>

                                <div className="mt-3 flex items-center justify-between text-sm">
                                    <span className="font-bold text-espresso-brown dark:text-milk">
                                        Subtotal: {formatPrice(item.unitPrice * item.quantity)}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveItem(item.cartKey)}
                                        className="cursor-pointer bg-transparent text-xs font-semibold text-cocoa-taupe underline hover:text-[#9e2a2b] dark:text-roast-muted dark:hover:text-red-400"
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
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-blush-oat pt-5 dark:border-roast-border">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-taupe dark:text-roast-muted">
                        Order Total
                    </p>
                    <p className="text-2xl font-extrabold text-espresso-brown dark:text-milk">
                        {formatPrice(cartTotal)}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to="/"
                        className="rounded-lg border border-cocoa-taupe px-5 py-2.5 text-sm font-semibold text-espresso-brown no-underline transition-colors hover:bg-blush-oat dark:border-roast-border dark:text-milk dark:hover:bg-roast-surface"
                    >
                        Continue Ordering
                    </Link>
                    <button
                        type="button"
                        onClick={handleCheckout}
                        className="cursor-pointer rounded-lg bg-espresso-brown px-7 py-2.5 text-base font-bold text-milk transition-colors hover:bg-dusty-rose hover:text-white dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
                    >
                        Place Order
                    </button>
                </div>
            </div>
        </section>
    );
};