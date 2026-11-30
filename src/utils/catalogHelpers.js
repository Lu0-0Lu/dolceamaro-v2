export const CATEGORY_MAP = {
    coffee: 'Coffee',
    'sweets-and-bread' : 'Sweets & Bread',
    pastas: 'Pastas',
};

export const CATEGORY_LIST = [
    { slug: 'coffee', name: 'Coffee' },
    { slug: 'sweets-and-bread', name: 'Sweets & Bread' },
    { slug: 'pastas', name: 'Pastas' },
];

export const getSlugForCategory = (categoryName) => {
    const match = CATEGORY_LIST.find((c) => c.name === categoryName);
    return match ? match.slug : 'coffee';
};

export const formatPrice = (amount) =>
    `₱${Number(amount).toLocaleString('en-PH', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })}`;