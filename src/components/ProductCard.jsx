import { useEffect, useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { CART_ACTIONS } from '@/reducers/cartReducer';
import { ImageWithFallback } from '@/components/ImageWithFallback';
import { formatPrice } from '@/utils/catalogHelpers';

export const ProductCard = ({ product, className = '' }) => {
    const { dispatch } = useCart();
    const options = product.options?.length
        ? product.options 
        : [{ label: 'Regular', addonPrice: 0 }];

    const [selectedIndex, setSelectedIndex] = useState (0);
    const [justAdded, setJustAdded] = useState(false);

    // Automatically reset feedback and cleans up timer if unmounted
    useEffect(() => {
        if (!justAdded) return;
        const timerId = setTimeout(() => setJustAdded(false), 1200);
        return () => clearTimeout(timerId);
    }, [justAdded]);

    const activeOption = options[selectedIndex] ?? options[0];
    const displayPrice = Number(product.price) + Number(activeOption.addonPrice ?? 0);

    const handleAddToCart = () => {
        dispatch({
            type: CART_ACTIONS.ADD_ITEM,
            payload: { product, option: activeOption },
        });
        setJustAdded(true);
    };

    return (
        <article 
            className={`flex flex-col justify-between rounded-xl border border-blush-oat bg-white p-4.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(59,47,42,0.08)] dark:border-roast-border dark:bg-roast-surface ${className}`}
        >
            <div>
                <div className="mb-4 flex h-[190px] w-full items-center justify-center rounded-lg bg-milk p-3 dark:bg-roast-bg">
                    <ImageWithFallback 
                        src={product.image}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain"
                    />
                </div>

                <p className="mb-1 text-xs font-bold uppercase tracking-[0.06em] text-dusty-rose">
                    {product.category}
                </p>

                <h4 className="mb-2 text-[1.05rem] font-bold leading-snug text-espresso-brown dark:text-milk">
                    {product.name}
                </h4>

                <div className="mb-4">
                    <label
                        htmlFor={`opt-${product.id}`}
                        className="mb-1 block text-xs text-cocoa-taupe dark:text-roast-muted"
                    >
                        {product.optionLabel || 'Options'}
                    </label>
                    <select
                        id={`opt-${product.id}`}
                        value={selectedIndex}
                        onChange={(e) => setSelectedIndex(Number(e.target.value))}
                        className="w-full rounded-md border border-blush-oat bg-milk px-2.5 py-1.5 text-sm text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-bg dark:text-milk"
                    >
                            {options.map((opt, idx) => (
                                <option key={opt.label} value={idx}>
                                    {opt.label}
                                    {opt.addonPrice > 0
                                        ? ` (+${formatPrice(opt.addonPrice)})`
                                        : ''}
                                </option>
                            ))}
                        </select>
                </div>
            </div>

            <div className="flex items-center justify-between border-t border-blush-oat pt-3 dark:border-roast-border">
                <span className="text-lg font-extrabold text-espresso-brown dark:text-milk">
                    {formatPrice(displayPrice)}
                </span>

                <button
                    type="button"
                    onClick={handleAddToCart}
                    className={`cursor-pointer rounded-md px-4 py-2  text-sm font-semibold transition-colors duration-200 ${
                        justAdded
                            ? 'bg-dusty-rose text-white'
                            : 'bg-espresso-brown text-milk hover:bg-dusty-rose hover:text-white dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white'
                    }`}
                >
                    {justAdded ? 'Added ✓' : 'Order'}
                </button>
            </div>
        </article>
    );
};