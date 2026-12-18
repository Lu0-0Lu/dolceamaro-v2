export const TextInput = ({
    name,
    label,
    value,
    onChange,
    type = 'text',
    placeholder = '',
    error = '',
}) => {
    return (
        <div>
            <label
                htmlFor={name}
                className="mb-1 block text-xs font-semibold text-cocoa-taupe dark:text-roast-muted"
            >
                {label}
            </label>
            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full rounded-lg border bg-milk px-3 py-2 text-sm text-espresso-brown focus:outline-none dark:bg-roast-bg dark:text-milk ${
                    error
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-blush-oat focus:border-dusty-rose dark:border-roast-border'
                }`}
            />
            {error && <p className="mt-1 text-xs font-medium text-red-500">{error}</p>}
        </div>
    );
};
