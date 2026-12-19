import { useEffect, useState } from "react";

/**
 * Tracks the GA4 "begin_checkout" event once when the user starts checkout.
 *
 * Usage in Cart.jsx:
 * const trackBeginCheckout = useBeginCheckout();
 * // Then call: trackBeginCheckout({ cartItems, selectedAddOnItems, totalPrice });
 *
 * The event fires once on first call with valid data.
 *
 * @param {{ cartItems: Array, selectedAddOnItems: Array, totalPrice: number }} params
 * @returns {Function} trackBeginCheckout - function to fire the event
 */
const useBeginCheckout = () => {
    const [hasFired, setHasFired] = useState(false);

    return (params) => {
        if (hasFired) return;
        if (!params) return;

        const { cartItems = [], selectedAddOnItems = [], totalPrice = 0 } = params;

        if (cartItems.length === 0 && selectedAddOnItems.length === 0) return;
        if (!Number.isFinite(Number(totalPrice)) || Number(totalPrice) <= 0) return;

        const items = [
            ...(cartItems || []).map((item) => ({
                item_id: String(item.id),
                item_name: item.name?.en || item.name?.ar || "Unknown product",
                price: Number(item.discountedPrice ?? item.price ?? 0),
                quantity: Number(item.quantity ?? 1),
            })),

            ...(selectedAddOnItems || []).map((item) => ({
                item_id: String(item.id),
                item_name: item.name?.en || item.name?.ar || "Unknown add-on",
                price: Number(item.price ?? 0),
                quantity: Number(item.quantity ?? 1),
            })),
        ];

        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
            ecommerce: null,
        });

        window.dataLayer.push({
            event: "begin_checkout",
            ecommerce: {
                currency: "KWD",
                value: Number(Number(totalPrice).toFixed(3)),
                items,
            },
        });

        setHasFired(true);
    };
};

export default useBeginCheckout;
