export const Footer = () => {
    return (
        <footer className="mt-auto border-t border-blush-oat bg-milk transition-colors duration-200 dark:border-roast-border dark:bg-roast-bg">
            <div className="mx-auto max-w-[1200px] px-6 py-6 text-sm text-cocoa-taupe dark:text-roast-muted">
                &copy; {new Date().getFullYear()} Dolceamaro Caffè. Artisanal Coffee, Sweets &amp; Pastas.
            </div>
        </footer>
    );
};