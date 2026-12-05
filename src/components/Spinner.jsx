export const Spinner = ({ label = 'Loading...' }) => {
    return (
        <div
            role="status"
            className="mx-auto flex max-w-[1200px] flex-col items-center justify-center gap-3 px-6 py-20 text-center"
        >
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-blush-oat border-t-dusty-rose dark:border-roast-border dark:border-t-dusty-rose" />
            <p className="text-sm font-semibold text-cocoa-taupe dark:text-roast-muted">
                {label}
            </p>
        </div>
    );
};