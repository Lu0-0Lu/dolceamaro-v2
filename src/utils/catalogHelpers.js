export const slugifyCategory = (name = '') =>
    name
        .toLowerCase()
        .trim()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

export const CATEGORY_LIST = [
    { slug: 'coffee', name: 'Coffee' },
    { slug: 'sweets-and-bread', name: 'Sweets & Bread' },
    { slug: 'pastas', name: 'Pastas' },
];

export const CATEGORY_MAP = CATEGORY_LIST.reduce((map, item) => {
    map[item.slug] = item.name;
    return map;
}, {});

export const getDynamicCategories = (products = []) => {
    const seen = new Set();
    const list = [];

    // Keep core categories in a predictable order first
    for (const item of CATEGORY_LIST) {
        seen.add(item.name.toLowerCase());
        list.push(item);
    }

    // Automatically append any newly created category present on a product
    for (const product of products) {
        const rawName = product?.category?.trim();
        if (!rawName) continue;
        const key = rawName.toLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            list.push({
                slug: slugifyCategory(rawName),
                name: rawName,
            });
        }
    }

    return list;
};

export const formatPrice = (value) =>
    `₱\u202F${Number(value || 0).toLocaleString('en-PH')}`;