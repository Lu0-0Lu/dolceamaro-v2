import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
    return (
        <section className="mx-auto max-w-[700px] px-6 py-20 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-dusty-rose">
                Error 404
            </p>
            <h1 className="mt-2 text-4xl font-bold text-espresso-brown dark:text-milk">
                Page Not Found
            </h1>
            <p className="mt-3 text-cocoa-taupe dark:text-roast-muted">
                Looks like that cup spilled—this page doesn&apos;t exist on the Dolceamaro menu.
            </p>
            <Link
                to="/"
                className="mt-7 inline-block rounded-lg bg-espresso-brown px-6 py-2.5 text-sm font-bold text-milk no-underline transition-colors hover:bg-dusty-rose dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
            >
                &larr; Return to All Menu
            </Link>
        </section>
    );
};
