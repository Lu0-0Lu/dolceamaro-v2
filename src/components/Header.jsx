import { Link, NavLink } from 'react-router-dom';
import { useThemeContext } from '@/contexts/ThemeContext';
import { useCart } from '@/contexts/CartContext';

const BASE_NAV_ITEMS = [
    { label: 'All Menu', to: '/' },
    { label: 'Coffee', to: '/category/coffee' },
    { label: 'Sweets & Bread', to: '/category/sweets-and-bread' },
    { label: 'Pastas', to: '/category/pastas' },
];

const ADMIN_NAV_ITEM = { label: 'Manage Menu', to: '/manage' };

export const Header = () => {
    const { theme, toggleTheme } = useThemeContext();
    const { cartCount } = useCart();

    const isDark = theme === 'dark';
    const showAdminLink = import.meta.env.VITE_SHOW_ADMIN_LINK === 'true';
    const navItems = showAdminLink
        ? [...BASE_NAV_ITEMS, ADMIN_NAV_ITEM]
        : BASE_NAV_ITEMS;

    const logoSrc = isDark
        ? '/assets/components/logo-for-dark.png'
        : '/assets/components/logo-for-light.png';

    const getNavLinkClass = ({ isActive }) =>
        `whitespace-nowrap rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:py-2 sm:text-sm ${
            isActive
                ? 'border-transparent bg-espresso-brown text-milk dark:bg-blush-oat dark:text-espresso-brown'
                : 'border-transparent text-cocoa-taupe hover:bg-blush-oat hover:text-espresso-brown dark:text-roast-muted dark:hover:bg-roast-surface dark:hover:text-milk'
        }`;

    return (
        <header className="sticky top-0 z-50 border-b border-blush-oat bg-milk transition-colors duration-200 dark:border-roast-border dark:bg-roast-bg">
            <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3.5">
                {/* Brand Logo */}
                <Link
                    to="/"
                    className="order-1 flex items-center gap-2.5 text-espresso-brown no-underline dark:text-milk"
                >
                    <img
                        src={logoSrc}
                        alt="Dolceamaro Caffè"
                        className={`h-10 w-10 shrink-0 scale-115 object-contain sm:h-[52px] sm:w-[52px] sm:scale-125 ${
                            isDark ? 'mix-blend-lighten' : 'mix-blend-multiply'
                        }`}
                    />
                    <span className="inline-flex flex-col items-center gap-0.5 leading-none">
                        <span className="font-serif-brand text-[1.3rem] font-bold italic tracking-[-0.01em] sm:text-[1.55rem]">
                            Dolceamaro
                        </span>
                        <span className="pl-[0.34em] text-[0.65rem] font-bold uppercase tracking-[0.34em] text-dusty-rose sm:text-[0.72rem]">
                            Caffè
                        </span>
                    </span>
                </Link>

                {/* Navigation Links (Row 2 on Mobile, Center on Desktop) */}
                <nav
                    aria-label="Main navigation"
                    className="no-scrollbar order-3 flex w-full flex-nowrap items-center justify-between gap-1 overflow-x-auto pt-1 md:order-2 md:w-auto md:flex-wrap md:justify-center md:gap-2 md:pt-0"
                >
                    {navItems.map(({ label, to }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={to === '/'}
                            className={getNavLinkClass}
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>

                {/* Right Controls: Theme Toggle + Cart */}
                <div className="order-2 flex items-center gap-2 md:order-3">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label="Toggle color theme"
                        className="cursor-pointer rounded-lg border border-blush-oat bg-transparent px-2.5 py-2 text-xs font-semibold text-espresso-brown transition-colors hover:bg-blush-oat dark:border-roast-border dark:text-milk dark:hover:bg-roast-surface"
                    >
                        {theme === 'dark' ? '☀ Light' : '☾ Dark'}
                    </button>

                    <Link
                        to="/cart"
                        className="inline-flex items-center gap-2 rounded-[10px] bg-blush-oat px-3 py-2 text-sm font-bold text-espresso-brown no-underline transition-colors hover:bg-dusty-rose hover:text-white dark:bg-roast-surface dark:text-milk dark:hover:bg-dusty-rose"
                    >
                        <span>Cart</span>
                        <span className="rounded-full bg-espresso-brown px-2 py-0.5 text-xs text-milk dark:bg-blush-oat dark:text-espresso-brown">
                            {cartCount}
                        </span>
                    </Link>
                </div>
            </div>
        </header>
    );
};