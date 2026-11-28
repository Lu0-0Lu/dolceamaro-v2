import { createContext, useContext, useEffect, useReducer } from "react"
import { cartReducer } from "@/reducers/cartReducer";

const STORAGE_KEY = 'dolceamaro_cart_v2';
const CartContext = createContext(null);

const loadInitialCart = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const parsed = stored ? JSON.parse(stored) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error('Failed to parse cart from localStorage. Starting empty.')
        return [];
    }
};

export const CartProvider = ({ children }) => {
    const [cart, dispatch] = useReducer(cartReducer, undefined, loadInitialCart);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    }, [cart]);

    // Derived state - calculated from cart instead of stored separately
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const cartTotal = cart.reduce(
        (total, item) => total + item.unitPrice * item.quantity,
        0
    );

    return (
        <CartContext.Provider value={{ cart, dispatch, cartCount, cartTotal }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error('useCart must be used inside a CartProvider');
    }

    return context;
};