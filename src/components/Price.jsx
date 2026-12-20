export const Price = ({ amount, className = '', symbolClassName = '' }) => {
    const formatted = Number(amount || 0).toLocaleString('en-PH');

    return (
        <span
            className={`inline-flex items-baseline whitespace-nowrap tabular-nums ${className}`}
        >
            <span
                aria-hidden="true"
                className={`mr-[0.18em] text-[0.8em] font-semibold opacity-75 ${symbolClassName}`}
            >
                ₱
            </span>
            <span className="sr-only">PHP </span>
            <span>{formatted}</span>
        </span>
    );
};