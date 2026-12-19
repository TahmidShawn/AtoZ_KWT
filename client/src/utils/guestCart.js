const STORAGE_KEY = "guest_cart_v1";
export const GUEST_CART_EVENT = "guest-cart-updated";

const defaultCart = () => ({ items: [], addOns: [] });

const clampQty = (qty) => {
    const n = Number(qty);
    if (!Number.isFinite(n)) return 1;
    return Math.max(1, Math.min(50, Math.floor(n)));
};

const normalizeCart = (cart) => {
    const items = Array.isArray(cart?.items)
        ? cart.items
              .map((item) => {
                  const cakeId = String(item?.cakeId || item?.cake || item?.id || "");
                  if (!cakeId) return null;

                  return {
                      cakeId,
                      quantity: clampQty(item?.quantity),
                      ...(item?.slug ? { slug: String(item.slug) } : {}),
                      ...(item?.product && typeof item.product === "object"
                          ? { product: item.product }
                          : {}),
                  };
              })
              .filter(Boolean)
        : [];

    const addOns = Array.isArray(cart?.addOns)
        ? cart.addOns
              .map((item) => {
                  const addOnId = String(item?.addOnId || item?.addOn || item?.id || "");
                  if (!addOnId) return null;

                  return {
                      addOnId,
                      quantity: clampQty(item?.quantity),
                      ...(item?.addOn && typeof item.addOn === "object"
                          ? { addOn: item.addOn }
                          : {}),
                  };
              })
              .filter(Boolean)
        : [];

    return { items, addOns };
};

export const readGuestCart = () => {
    if (typeof window === "undefined") return defaultCart();

    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultCart();
        return normalizeCart(JSON.parse(raw));
    } catch {
        return defaultCart();
    }
};

export const writeGuestCart = (cart) => {
    const normalized = normalizeCart(cart);

    if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        window.dispatchEvent(new CustomEvent(GUEST_CART_EVENT, { detail: normalized }));
    }

    return normalized;
};

export const clearGuestCart = () => writeGuestCart(defaultCart());

export const getCartItemCount = (cart) => {
    const items = Array.isArray(cart?.items) ? cart.items : [];
    const addOns = Array.isArray(cart?.addOns) ? cart.addOns : [];
    return (
        items.reduce((sum, item) => sum + clampQty(item.quantity), 0) +
        addOns.reduce((sum, item) => sum + clampQty(item.quantity), 0)
    );
};

export const getGuestCartCount = (cart = readGuestCart()) =>
    getCartItemCount(cart);

const toProductSnapshot = (product) => {
    if (!product || typeof product !== "object") return undefined;

    return {
        _id: product._id || product.id,
        slug: product.slug,
        name: product.name,
        images: product.images,
        price: product.price,
        discountPercentage: product.discountPercentage,
        discountedPrice: product.discountedPrice,
        size: product.size,
        weightSize: product.weightSize,
        servings: product.servings,
        stock: product.stock,
        isActive: product.isActive,
        category: product.category,
    };
};

export const addGuestCartItem = (cakeId, quantity = 1, product = null) => {
    const cart = readGuestCart();
    const id = String(cakeId);
    const existing = cart.items.find((item) => item.cakeId === id);
    const snapshot = toProductSnapshot(product);
    const slug = product?.slug;

    if (existing) {
        existing.quantity = clampQty(existing.quantity + clampQty(quantity));
        if (slug) existing.slug = slug;
        if (snapshot) existing.product = snapshot;
    } else {
        cart.items.push({
            cakeId: id,
            quantity: clampQty(quantity),
            ...(slug ? { slug } : {}),
            ...(snapshot ? { product: snapshot } : {}),
        });
    }

    return writeGuestCart(cart);
};

export const updateGuestCartItem = (cakeId, quantity) => {
    const cart = readGuestCart();
    const id = String(cakeId);
    const existing = cart.items.find((item) => item.cakeId === id);

    if (!existing) return cart;

    existing.quantity = clampQty(quantity);
    return writeGuestCart(cart);
};

export const removeGuestCartItem = (cakeId) => {
    const cart = readGuestCart();
    const id = String(cakeId);
    cart.items = cart.items.filter((item) => item.cakeId !== id);
    return writeGuestCart(cart);
};

const toAddOnSnapshot = (addOn) => {
    if (!addOn || typeof addOn !== "object") return undefined;

    return {
        _id: addOn._id || addOn.id,
        name: addOn.name,
        imageUrl: addOn.imageUrl || addOn.image,
        price: addOn.price,
        isActive: addOn.isActive,
    };
};

export const addGuestCartAddOn = (addOnId, quantity = 1, addOn = null) => {
    const cart = readGuestCart();
    const id = String(addOnId);
    const existing = cart.addOns.find((item) => item.addOnId === id);
    const snapshot = toAddOnSnapshot(addOn);

    if (existing) {
        existing.quantity = clampQty(existing.quantity + clampQty(quantity));
        if (snapshot) existing.addOn = snapshot;
    } else {
        cart.addOns.push({
            addOnId: id,
            quantity: clampQty(quantity),
            ...(snapshot ? { addOn: snapshot } : {}),
        });
    }

    return writeGuestCart(cart);
};

export const updateGuestCartAddOn = (addOnId, quantity) => {
    const cart = readGuestCart();
    const id = String(addOnId);
    const existing = cart.addOns.find((item) => item.addOnId === id);

    if (!existing) return cart;

    existing.quantity = clampQty(quantity);
    return writeGuestCart(cart);
};

export const removeGuestCartAddOn = (addOnId) => {
    const cart = readGuestCart();
    const id = String(addOnId);
    cart.addOns = cart.addOns.filter((item) => item.addOnId !== id);
    return writeGuestCart(cart);
};

export const removeGuestCartItems = (cakeIds = [], addOnIds = []) => {
    const cart = readGuestCart();
    const cakeIdSet = new Set((cakeIds || []).map((id) => String(id)));
    const addOnIdSet = new Set((addOnIds || []).map((id) => String(id)));

    if (cakeIdSet.size) {
        cart.items = cart.items.filter((item) => !cakeIdSet.has(item.cakeId));
    }

    if (addOnIdSet.size) {
        cart.addOns = cart.addOns.filter((item) => !addOnIdSet.has(item.addOnId));
    }

    return writeGuestCart(cart);
};

export const subscribeGuestCart = (listener) => {
    if (typeof window === "undefined") return () => {};

    const handler = () => listener(readGuestCart());
    window.addEventListener(GUEST_CART_EVENT, handler);
    window.addEventListener("storage", handler);

    return () => {
        window.removeEventListener(GUEST_CART_EVENT, handler);
        window.removeEventListener("storage", handler);
    };
};
