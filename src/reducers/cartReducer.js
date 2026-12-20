export const CART_ACTIONS = {
    ADD_ITEM: 'ADD_ITEM',
    UPDATE_QTY: 'UPDATE_QTY',
    UPDATE_OPTION: 'UPDATE_OPTION',
    REMOVE_ITEM: 'REMOVE_ITEM',
    CLEAR_CART: 'CLEAR_CART',
};

export const buildCartKey = (productId, optionLabel) =>
    `${productId}::${optionLabel}`;

export const cartReducer = (cart, action) => {
    switch (action.type) {
        case CART_ACTIONS.ADD_ITEM: {
            const {
                product,
                option,
                optionLabel: payloadOptionLabel,
                addonPrice: payloadAddonPrice,
                quantity = 1,
            } = action.payload;

            const optionLabel = payloadOptionLabel ?? option?.label ?? 'Regular';
            const addonPrice = Number(payloadAddonPrice ?? option?.addonPrice ?? 0);
            const addedQty = Math.max(1, Number(quantity) || 1);
            const cartKey = buildCartKey(product.id, optionLabel);
            const unitPrice = Number(product.price) + addonPrice;

            const existingItem = cart.find((item) => item.cartKey === cartKey);

            if (existingItem) {
                return cart.map((item) =>
                    item.cartKey === cartKey
                        ? { ...item, quantity: item.quantity + addedQty }
                        : item
                );
            }

            return [
                ...cart,
                {
                    cartKey,
                    id: product.id,
                    name: product.name,
                    category: product.category,
                    image: product.image,
                    basePrice: Number(product.price),
                    optionLabel,
                    addonPrice,
                    unitPrice,
                    quantity: addedQty,
                },
            ];
        }

        case CART_ACTIONS.UPDATE_QTY: {
            const { cartKey, quantity } = action.payload;

            if (quantity <= 0) {
                return cart.filter((item) => item.cartKey !== cartKey);
            }

            return cart.map((item) =>
                item.cartKey === cartKey ? { ...item, quantity } : item
            );
        }

        case CART_ACTIONS.UPDATE_OPTION: {
            const { cartKey, newOption } = action.payload;
            const targetItem = cart.find((item) => item.cartKey === cartKey);
            if (!targetItem) return cart;

            const newLabel = newOption.label;
            const newAddon = Number(newOption.addonPrice ?? 0);
            const newCartKey = buildCartKey(targetItem.id, newLabel);

            if (newCartKey === cartKey) return cart;

            const matchingItem = cart.find(
                (item) => item.cartKey === newCartKey
            );

            // If the new option matches an existing item, merge quantities
            if (matchingItem) {
                return cart
                    .filter((item) => item.cartKey !== cartKey)
                    .map((item) =>
                        item.cartKey === newCartKey
                            ? {
                                  ...item,
                                  quantity: item.quantity + targetItem.quantity,
                              }
                            : item
                    );
            }

            // Otherwise, update the target item with the new option and unitPrice
            return cart.map((item) =>
                item.cartKey === cartKey
                    ? {
                          ...item,
                          optionLabel: newLabel,
                          addonPrice: newAddon,
                          unitPrice: Number(targetItem.basePrice) + newAddon,
                          cartKey: newCartKey,
                      }
                    : item
            );
        }

        case CART_ACTIONS.REMOVE_ITEM: {
            const { cartKey } = action.payload;
            return cart.filter((item) => item.cartKey !== cartKey);
        }

        case CART_ACTIONS.CLEAR_CART:
            return [];

        default:
            throw new Error(`Unknown action type: ${action.type}`);
    }
};