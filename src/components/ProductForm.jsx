import { useEffect, useState } from 'react';
import { TextInput } from '@/components/TextInput';
import { SelectInput } from '@/components/SelectInput';
import { CATEGORY_LIST } from '@/utils/catalogHelpers';

const EMPTY_FORM = {
    name: '',
    category: '',
    price: '',
    image: '',
    optionLabel: 'Options',
    featured: false,
};

const CATEGORY_OPTIONS = CATEGORY_LIST.map(({ name }) => ({
    value: name,
    label: name,
}));

export const ProductForm = ({ editingProduct, onSave, onCancelEdit, saving }) => {
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editingProduct) {
            setFormData({
                name: editingProduct.name ?? '',
                category: editingProduct.category ?? '',
                price: String(editingProduct.price ?? ''),
                image: editingProduct.image ?? '',
                optionLabel: editingProduct.optionLabel ?? 'Options',
                featured: Boolean(editingProduct.featured),
            });
        } else {
            setFormData(EMPTY_FORM);
        }
        setErrors({});
    }, [editingProduct]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const formIsValid = () => {
        const nextErrors = {};
        if (!formData.name.trim()) nextErrors.name = 'Product name is required.';
        if (!formData.category) nextErrors.category = 'Please choose a category.';
        if (!formData.price || Number(formData.price) <= 0) {
            nextErrors.price = 'Price must be greater than 0.';
        }
        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formIsValid()) return;

        const payload = {
            ...(editingProduct ?? {}),
            name: formData.name.trim(),
            category: formData.category,
            price: Number(formData.price),
            image: formData.image.trim() || '/assets/placeholder.png',
            optionLabel: formData.optionLabel.trim() || 'Options',
            featured: formData.featured,
            options: editingProduct?.options?.length
                ? editingProduct.options
                : [{ label: 'Regular', addonPrice: 0 }],
        };

        const succeeded = await onSave(payload);
        if (succeeded && !editingProduct) {
            setFormData(EMPTY_FORM);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-blush-oat bg-white p-6 dark:border-roast-border dark:bg-roast-surface"
        >
            <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-espresso-brown dark:text-milk">
                    {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Menu Item'}
                </h2>
                {editingProduct && (
                    <button
                        type="button"
                        onClick={onCancelEdit}
                        className="cursor-pointer text-xs font-semibold text-dusty-rose hover:underline"
                    >
                        Cancel Edit
                    </button>
                )}
            </div>

            <div className="space-y-4">
                <TextInput
                    name="name"
                    label="Product Name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Iced Caramel Macchiato"
                    error={errors.name}
                />

                <SelectInput
                    name="category"
                    label="Category"
                    value={formData.category}
                    onChange={handleChange}
                    options={CATEGORY_OPTIONS}
                    defaultOption="Choose a category"
                    error={errors.category}
                />

                <TextInput
                    name="price"
                    label="Base Price (₱)"
                    type="number"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="145"
                    error={errors.price}
                />

                <TextInput
                    name="image"
                    label="Image Path (optional)"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="/assets/coffee/latte.png"
                />

                <TextInput
                    name="optionLabel"
                    label="Option Group Label"
                    value={formData.optionLabel}
                    onChange={handleChange}
                    placeholder="Shots & Milk"
                />

                <label className="flex cursor-pointer items-center gap-2 text-sm text-espresso-brown dark:text-milk">
                    <input
                        type="checkbox"
                        name="featured"
                        checked={formData.featured}
                        onChange={handleChange}
                        className="h-4 w-4 accent-dusty-rose"
                    />
                    Feature in Hero Slideshow
                </label>
            </div>

            <button
                type="submit"
                disabled={saving}
                className="mt-6 w-full cursor-pointer rounded-lg bg-espresso-brown px-4 py-2.5 text-sm font-bold text-milk transition-colors hover:bg-dusty-rose disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
            >
                {saving
                    ? 'Saving…'
                    : editingProduct
                      ? 'Save Changes'
                      : 'Add Menu Item'}
            </button>
        </form>
    );
};