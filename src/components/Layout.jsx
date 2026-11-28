import { useThemeContext } from '@/contexts/ThemeContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const Layout = ({ children  }) => {
    const { theme } = useThemeContext();

    return (
        <div
        data-theme={theme}
        className="flex min-h-screen flex-col bg-milk text-espresso-brown transition-colors duration-200 dark:bg-roast-bg dark:text-milk"
        >
            <Header cartCount={0} />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
};