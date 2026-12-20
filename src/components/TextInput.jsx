export const TextInput = ({
    name,
    label,
    type = 'text',
    value,
    onChange,
    placeholder,
    error,
    autoComplete = 'off',
}) => (
    <div>
        {label && (
            <label
                htmlFor={name}
                className="mb-1 block text-xs font-semibold text-cocoa-taupe dark:text-roast-muted"
            >
                {label}
            </label>
        )}
        <input
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            autoComplete={autoComplete}
            /* ...keep your existing className... */
        />
        {error && <p className="mt-1 text-xs font-medium text-red-500">{error}</p>}
    </div>
);