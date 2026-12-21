import { Link, NavLink } from 'react-router-dom';
import { useThemeContext } from '@/contexts/ThemeContext';
import { useCart } from '@/contexts/CartContext';

const BASE_NAV_ITEMS = [
    { label: 'Home', to: '/' },
    { label: 'Menu', to: '/menu' },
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

    const getNavLinkClass = ({ isActive }) =>
        `whitespace-nowrap rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:py-2 sm:text-sm ${
            isActive
                ? 'border-transparent bg-espresso-brown text-milk dark:bg-blush-oat dark:text-espresso-brown'
                : 'border-transparent text-cocoa-taupe hover:bg-blush-oat hover:text-espresso-brown dark:text-roast-muted dark:hover:bg-roast-surface dark:hover:text-milk'
        }`;

    return (
        <header className="sticky top-0 z-50 border-b border-blush-oat/80 bg-milk/85 backdrop-blur-md transition-colors duration-200 dark:border-roast-border dark:bg-roast-bg/85">
            <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-5 sm:px-6 sm:py-4 lg:px-10">
                {/* Brand Logo (stacked light/dark assets prevent 1-frame blank swap on first toggle) */}
                <Link
                    to="/"
                    className="order-1 flex items-center gap-2.5 text-espresso-brown no-underline dark:text-milk"
                >
                    <span className="relative h-10 w-10 shrink-0 sm:h-[52px] sm:w-[52px]">
                        <img
                            src="/assets/components/logo-for-light.png"
                            alt={isDark ? '' : 'Dolceamaro Caffè'}
                            aria-hidden={isDark ? 'true' : undefined}
                            className={`absolute inset-0 h-full w-full scale-115 object-contain mix-blend-multiply transition-opacity duration-300 sm:scale-125 ${
                                isDark ? 'pointer-events-none opacity-0' : 'opacity-100'
                            }`}
                        />
                        <img
                            src="/assets/components/logo-for-dark.png"
                            alt={isDark ? 'Dolceamaro Caffè' : ''}
                            aria-hidden={isDark ? undefined : 'true'}
                            className={`absolute inset-0 h-full w-full scale-115 object-contain mix-blend-lighten transition-opacity duration-300 sm:scale-125 ${
                                isDark ? 'opacity-100' : 'pointer-events-none opacity-0'
                            }`}
                        />
                    </span>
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
                        role="switch"
                        aria-checked={isDark}
                        aria-label={isDark ? 'Dark mode on, switch to light mode' : 'Light mode on, switch to dark mode'}
                        title={isDark ? 'Dark mode active' : 'Light mode active'}
                        onClick={toggleTheme}
                        className="relative inline-flex h-9 w-[70px] shrink-0 cursor-pointer items-center rounded-full border border-cocoa-taupe/25 bg-blush-oat/80 p-1 transition-colors duration-200 hover:border-dusty-rose focus:outline-none focus-visible:ring-2 focus-visible:ring-dusty-rose dark:border-roast-border dark:bg-roast-surface"
                    >
                        {/* Sliding Thumb */}
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none h-7 w-7 rounded-full bg-espresso-brown shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] dark:bg-blush-oat ${
                                isDark ? 'translate-x-8' : 'translate-x-0'
                            }`}
                        />

                        {/* Sun Icon (Light slot) */}
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-1 flex h-7 w-7 items-center justify-center transition-all duration-300 ${
                                isDark
                                    ? 'rotate-45 scale-90 text-roast-muted opacity-70'
                                    : 'rotate-0 scale-100 text-milk opacity-100'
                            }`}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                                <circle cx="12" cy="12" r="4" />
                                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                            </svg>
                        </span>

                        {/* Moon Icon (Dark slot) */}
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute right-1 flex h-7 w-7 items-center justify-center transition-all duration-300 ${
                                isDark
                                    ? 'rotate-0 scale-100 text-espresso-brown opacity-100'
                                    : '-rotate-45 scale-90 text-cocoa-taupe opacity-70'
                            }`}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
                            </svg>
                        </span>
                    </button>

                    <Link
                        to="/cart"
                        aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
                        title="Cart"
                        className="group inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-cocoa-taupe/25 bg-blush-oat/80 pl-3 pr-2 text-espresso-brown no-underline transition-colors hover:border-dusty-rose hover:bg-dusty-rose hover:text-white active:scale-95 dark:border-roast-border dark:bg-roast-surface dark:text-milk dark:hover:border-dusty-rose dark:hover:bg-dusty-rose"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                            className="h-[18px] w-[18px] shrink-0"
                        >
                            <path
                                d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.46-1.15L21 7.2H6.1"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M6.1 7.2H21l-1.84 7.05a1.5 1.5 0 0 1-1.46 1.15H8.8a1.5 1.5 0 0 1-1.5-1.2L6.1 7.2Z"
                                fill="currentColor"
                                fillOpacity="0.18"
                            />
                            <circle cx="9.8" cy="19.3" r="1.4" fill="currentColor" />
                            <circle cx="17.3" cy="19.3" r="1.4" fill="currentColor" />
                        </svg>
                        <span className="sr-only">Cart</span>
                        <span
                            key={cartCount}
                            className="animate-quick-pop inline-flex min-w-[22px] items-center justify-center rounded-full bg-espresso-brown px-1.5 py-0.5 text-xs font-bold tabular-nums text-milk transition-colors group-hover:bg-white group-hover:text-espresso-brown dark:bg-blush-oat dark:text-espresso-brown dark:group-hover:bg-white dark:group-hover:text-espresso-brown"
                        >
                            {cartCount}
                        </span>
                    </Link>
                </div>
            </div>
        </header>
    );
};