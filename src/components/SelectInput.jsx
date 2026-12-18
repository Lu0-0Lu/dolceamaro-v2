export const SelectInput = ({
    name,
    label,
    value,
    onChange,
    options = [],
    defaultOption = 'Select an option',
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
            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                className={`w-full rounded-lg border bg-milk px-3 py-2 text-sm text-espresso-brown focus:outline-none dark:bg-roast-bg dark:text-milk ${
                    error
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-blush-oat focus:border-dusty-rose dark:border-roast-border'
                }`}
            >
                <option value="">{defaultOption}</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && <p className="mt-1 text-xs font-medium text-red-500">{error}</p>}
        </div>
    );
};
