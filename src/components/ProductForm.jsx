import { useEffect, useRef, useState } from 'react';
import { TextInput } from '@/components/TextInput';
import { SelectInput } from '@/components/SelectInput';
import { CATEGORY_LIST } from '@/utils/catalogHelpers';
import { uploadImage } from '@/services/uploadService';

const EMPTY_FORM = {
    name: '',
    category: '',
    price: '',
    image: '',
    heroImage: '',
    optionLabel: 'Options',
    featured: false,
    options: [{ label: 'Regular', addonPrice: '0' }],
};

export const ProductForm = ({
    editingProduct,
    categories = CATEGORY_LIST,
    onSave,
    onCancelEdit,
    saving,
}) => {
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [addingCategory, setAddingCategory] = useState(false);
    const [customCategory, setCustomCategory] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [heroFile, setHeroFile] = useState(null);
    const [heroPreview, setHeroPreview] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const imageInputRef = useRef(null);
    const heroInputRef = useRef(null);

    const categoryOptions = categories.map(({ name }) => ({
        value: name,
        label: name,
    }));

    const resetFileInputs = () => {
        setImageFile(null);
        setHeroFile(null);
        if (imageInputRef.current) imageInputRef.current.value = '';
        if (heroInputRef.current) heroInputRef.current.value = '';
    };

    useEffect(() => {
        if (editingProduct) {
            setFormData({
                name: editingProduct.name ?? '',
                category: editingProduct.category ?? '',
                price: String(editingProduct.price ?? ''),
                image: editingProduct.image ?? '',
                heroImage: editingProduct.heroImage ?? '',
                optionLabel: editingProduct.optionLabel ?? 'Options',
                featured: Boolean(editingProduct.featured),
                options: editingProduct.options?.length
                    ? editingProduct.options.map((opt) => ({
                          label: opt.label ?? '',
                          addonPrice: String(opt.addonPrice ?? 0),
                      }))
                    : [{ label: 'Regular', addonPrice: '0' }],
            });
        } else {
            setFormData(EMPTY_FORM);
        }
        setAddingCategory(false);
        setCustomCategory('');
        resetFileInputs();
        setErrors({});
    }, [editingProduct]);

    useEffect(() => {
        if (!imageFile) {
            setImagePreview('');
            return;
        }
        const url = URL.createObjectURL(imageFile);
        setImagePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [imageFile]);

    useEffect(() => {
        if (!heroFile) {
            setHeroPreview('');
            return;
        }
        const url = URL.createObjectURL(heroFile);
        setHeroPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [heroFile]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));

        if (name === 'image' && imageFile) {
            setImageFile(null);
            if (imageInputRef.current) imageInputRef.current.value = '';
        }

        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleToggleNewCategory = () => {
        const next = !addingCategory;
        setAddingCategory(next);
        setCustomCategory('');

        if (next) {
            setFormData((prev) => ({ ...prev, category: '' }));
        } else {
            const existsInList = categories.some(
                (cat) => cat.name === formData.category
            );
            if (!existsInList) {
                setFormData((prev) => ({ ...prev, category: '' }));
            }
        }

        if (errors.category) {
            setErrors((prev) => ({ ...prev, category: '' }));
        }
    };

    const handleCustomCategoryChange = (e) => {
        const val = e.target.value;
        setCustomCategory(val);
        setFormData((prev) => ({ ...prev, category: val }));
        if (errors.category) {
            setErrors((prev) => ({ ...prev, category: '' }));
        }
    };

    const handleOptionChange = (index, field, value) => {
        setFormData((prev) => ({
            ...prev,
            options: prev.options.map((opt, i) =>
                i === index ? { ...opt, [field]: value } : opt
            ),
        }));
    };

    const handleAddOption = () => {
        setFormData((prev) => ({
            ...prev,
            options: [...prev.options, { label: '', addonPrice: '0' }],
        }));
    };

    const handleRemoveOption = (index) => {
        setFormData((prev) => ({
            ...prev,
            options: prev.options.filter((_, i) => i !== index),
        }));
    };

    const handleImageFileChange = (e) => {
        const file = e.target.files?.[0] || null;
        setImageFile(file);
        if (errors.image) setErrors((prev) => ({ ...prev, image: '' }));
    };

    const handleHeroFileChange = (e) => {
        const file = e.target.files?.[0] || null;
        setHeroFile(file);
        if (errors.heroImage) setErrors((prev) => ({ ...prev, heroImage: '' }));
    };

    const handleClearHero = () => {
        setHeroFile(null);
        if (heroInputRef.current) heroInputRef.current.value = '';
        setFormData((prev) => ({ ...prev, heroImage: '' }));
        if (errors.heroImage) setErrors((prev) => ({ ...prev, heroImage: '' }));
    };

    const formIsValid = () => {
        const nextErrors = {};
        if (!formData.name.trim()) nextErrors.name = 'Product name is required.';
        if (!formData.category.trim()) {
            nextErrors.category = 'Please choose or enter a category.';
        }
        if (!formData.price || Number(formData.price) <= 0) {
            nextErrors.price = 'Price must be greater than 0.';
        }
        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formIsValid()) return;

        let resolvedImage = formData.image.trim() || '/assets/placeholder.png';
        let resolvedHeroImage = formData.heroImage.trim();

        if (imageFile || heroFile) {
            setIsUploading(true);
            const uploadErrors = {};

            if (imageFile) {
                try {
                    const uploaded = await uploadImage(imageFile, { maxWidth: 800 });
                    resolvedImage = uploaded.url;
                } catch (err) {
                    uploadErrors.image = err.message;
                }
            }

            if (heroFile) {
                try {
                    const uploadedHero = await uploadImage(heroFile, { maxWidth: 1600 });
                    resolvedHeroImage = uploadedHero.url;
                } catch (err) {
                    uploadErrors.heroImage = err.message;
                }
            }

            setIsUploading(false);

            if (Object.keys(uploadErrors).length > 0) {
                setErrors((prev) => ({ ...prev, ...uploadErrors }));
                return;
            }
        }

        const cleanedOptions = formData.options
            .filter((opt) => opt.label.trim() !== '')
            .map((opt) => ({
                label: opt.label.trim(),
                addonPrice: Math.max(0, Number(opt.addonPrice) || 0),
            }));

        const payload = {
            ...(editingProduct ?? {}),
            name: formData.name.trim(),
            category: formData.category.trim(),
            price: Number(formData.price),
            image: resolvedImage,
            heroImage: resolvedHeroImage,
            optionLabel: formData.optionLabel.trim() || 'Options',
            featured: formData.featured,
            options: cleanedOptions.length
                ? cleanedOptions
                : [{ label: 'Regular', addonPrice: 0 }],
        };

        const succeeded = await onSave(payload);
        if (succeeded && !editingProduct) {
            setFormData(EMPTY_FORM);
            setAddingCategory(false);
            setCustomCategory('');
            resetFileInputs();
        }
    };

    const isBusy = saving || isUploading;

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
                    autoComplete="off"
                    error={errors.name}
                />

                <div>
                    <div className="mb-1 flex items-center justify-between">
                        <label
                            htmlFor={addingCategory ? 'customCategory' : 'category'}
                            className="text-xs font-semibold text-cocoa-taupe dark:text-roast-muted"
                        >
                            Category
                        </label>
                        <button
                            type="button"
                            onClick={handleToggleNewCategory}
                            className="cursor-pointer text-[11px] font-bold text-dusty-rose hover:underline"
                        >
                            {addingCategory ? 'Choose existing' : '+ New Category'}
                        </button>
                    </div>

                    {addingCategory ? (
                        <TextInput
                            name="customCategory"
                            label=""
                            value={customCategory}
                            onChange={handleCustomCategoryChange}
                            placeholder="e.g. Matcha & Tea"
                            autoComplete="off"
                            error={errors.category}
                        />
                    ) : (
                        <SelectInput
                            name="category"
                            label=""
                            value={formData.category}
                            onChange={handleChange}
                            options={categoryOptions}
                            defaultOption="Choose a category"
                            error={errors.category}
                        />
                    )}
                </div>

                <TextInput
                    name="price"
                    label="Base Price (₱)"
                    type="number"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="145"
                    autoComplete="off"
                    error={errors.price}
                />

                <div>
                    <TextInput
                        name="image"
                        label="Product Image Path (optional)"
                        value={formData.image}
                        onChange={handleChange}
                        placeholder="/assets/coffee/latte.png"
                        autoComplete="off"
                    />
                    <div className="mt-2">
                        <div className="mb-1 flex items-center justify-between">
                            <label
                                htmlFor="product-image-file"
                                className="text-[11px] font-semibold text-cocoa-taupe dark:text-roast-muted"
                            >
                                Or browse an image file
                            </label>
                            {imageFile && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setImageFile(null);
                                        if (imageInputRef.current) {
                                            imageInputRef.current.value = '';
                                        }
                                    }}
                                    className="cursor-pointer text-[11px] font-semibold text-dusty-rose hover:underline"
                                >
                                    Clear file
                                </button>
                            )}
                        </div>
                        <input
                            id="product-image-file"
                            name="productImageFile"
                            ref={imageInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileChange}
                            className="block w-full cursor-pointer text-xs text-cocoa-taupe file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blush-oat file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-espresso-brown hover:file:bg-dusty-rose hover:file:text-white dark:text-roast-muted dark:file:bg-roast-bg dark:file:text-milk"
                        />
                        {errors.image && (
                            <p className="mt-1 text-xs font-medium text-red-500">
                                {errors.image}
                            </p>
                        )}
                        {(imagePreview || formData.image) && (
                            <img
                                src={imagePreview || formData.image}
                                alt="Product preview"
                                className="mt-2 h-24 w-24 rounded-lg border border-blush-oat bg-milk object-contain p-1 dark:border-roast-border dark:bg-roast-bg"
                            />
                        )}
                    </div>
                </div>

                <TextInput
                    name="optionLabel"
                    label="Option Group Label"
                    value={formData.optionLabel}
                    onChange={handleChange}
                    placeholder="Shots & Milk"
                    autoComplete="off"
                />

                <div>
                    <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-cocoa-taupe dark:text-roast-muted">
                            Add-on Options
                        </span>
                        <button
                            type="button"
                            onClick={handleAddOption}
                            className="cursor-pointer text-xs font-bold text-dusty-rose hover:underline"
                        >
                            + Add Option
                        </button>
                    </div>

                    <div className="space-y-2">
                        {formData.options.map((opt, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <input
                                    id={`option-label-${index}`}
                                    name={`optionLabel_${index}`}
                                    type="text"
                                    autoComplete="off"
                                    aria-label={`Option ${index + 1} label`}
                                    value={opt.label}
                                    onChange={(e) =>
                                        handleOptionChange(index, 'label', e.target.value)
                                    }
                                    placeholder="e.g. Oat Milk"
                                    className="min-w-0 flex-1 rounded-lg border border-blush-oat bg-milk px-2.5 py-1.5 text-sm text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-bg dark:text-milk"
                                />
                                <input
                                    id={`option-price-${index}`}
                                    name={`optionAddonPrice_${index}`}
                                    type="number"
                                    min="0"
                                    autoComplete="off"
                                    aria-label={`Option ${index + 1} add-on price`}
                                    value={opt.addonPrice}
                                    onChange={(e) =>
                                        handleOptionChange(
                                            index,
                                            'addonPrice',
                                            e.target.value
                                        )
                                    }
                                    placeholder="+₱"
                                    className="w-20 rounded-lg border border-blush-oat bg-milk px-2.5 py-1.5 text-sm text-espresso-brown focus:border-dusty-rose focus:outline-none dark:border-roast-border dark:bg-roast-bg dark:text-milk"
                                />
                                {formData.options.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveOption(index)}
                                        aria-label="Remove option"
                                        className="cursor-pointer rounded-md px-2 py-1 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <label
                    htmlFor="product-featured"
                    className="flex cursor-pointer items-center gap-2 text-sm text-espresso-brown dark:text-milk"
                >
                    <input
                        id="product-featured"
                        type="checkbox"
                        name="featured"
                        checked={formData.featured}
                        onChange={handleChange}
                        className="h-4 w-4 accent-dusty-rose"
                    />
                    Feature in Hero Slideshow
                </label>

                <div>
                    <div className="mb-1 flex items-center justify-between">
                        <label
                            htmlFor="hero-image-file"
                            className="text-xs font-semibold text-cocoa-taupe dark:text-roast-muted"
                        >
                            Hero Banner Image (optional)
                        </label>
                        {(heroPreview || formData.heroImage) && (
                            <button
                                type="button"
                                onClick={handleClearHero}
                                className="cursor-pointer text-[11px] font-semibold text-red-500 hover:underline"
                            >
                                Remove
                            </button>
                        )}
                    </div>
                    <input
                        id="hero-image-file"
                        name="heroImageFile"
                        ref={heroInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleHeroFileChange}
                        className="block w-full cursor-pointer text-xs text-cocoa-taupe file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blush-oat file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-espresso-brown hover:file:bg-dusty-rose hover:file:text-white dark:text-roast-muted dark:file:bg-roast-bg dark:file:text-milk"
                    />
                    {errors.heroImage && (
                        <p className="mt-1 text-xs font-medium text-red-500">
                            {errors.heroImage}
                        </p>
                    )}
                    {(heroPreview || formData.heroImage) && (
                        <img
                            src={heroPreview || formData.heroImage}
                            alt="Hero banner preview"
                            className="mt-2 h-24 w-full rounded-lg border border-blush-oat object-cover dark:border-roast-border"
                        />
                    )}
                </div>
            </div>

            <button
                type="submit"
                disabled={isBusy}
                className="mt-6 w-full cursor-pointer rounded-lg bg-espresso-brown px-4 py-2.5 text-sm font-bold text-milk transition-colors hover:bg-dusty-rose disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blush-oat dark:text-espresso-brown dark:hover:bg-dusty-rose dark:hover:text-white"
            >
                {isUploading
                    ? 'Uploading image…'
                    : saving
                      ? 'Saving…'
                      : editingProduct
                        ? 'Save Changes'
                        : 'Add Menu Item'}
            </button>
        </form>
    );
};
