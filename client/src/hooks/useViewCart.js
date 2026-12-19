import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Tracks the GA4 "view_cart" event when the cart page loads.
 *
 * Uses the real cart data returned by the backend `/cart` endpoint,
 * including both cakes and nested add-ons.
 *
 * @param {{ cartData: import("@/hooks/useGet").default["data"] | undefined }} params
 */
const useViewCart = ({ cartData }) => {
    const { language = "en" } = useLanguage();

    useEffect(() => {
        if (!cartData) return;

        const items = [];

        // Cakes from the cart collection
        if (Array.isArray(cartData.items) && cartData.items.length > 0) {
            items.push(
                ...cartData.items
                    .filter((item) => item?.cake?._id)
                    .map((item) => {
                        const cake = item.cake;
                        const price = Number(cake.price ?? 0);
                        const discountPercentage = Number(
                            cake.discountPercentage ?? 0,
                        );
                        const discountedPrice = Number(
                            cake.discountedPrice ??
                                (
                                    price -
                                    (price * discountPercentage) / 100
                                ).toFixed(3),
                        );

                        return {
                            item_id: String(cake._id),
                            item_name:
                                cake.name?.[language] ||
                                cake.name?.en ||
                                "Unknown product",
                            price: discountedPrice,
                            quantity: Number(item.quantity) || 1,
                        };
                    }),
            );
        }

        // Add-ons stored on the cart
        if (Array.isArray(cartData.addOns) && cartData.addOns.length > 0) {
            items.push(
                ...cartData.addOns
                    .filter((item) => item?.addOn?._id)
                    .map((item) => ({
                        item_id: String(item.addOn._id),
                        item_name:
                            item.addOn.name?.[language] ||
                            item.addOn.name?.en ||
                            "Unknown add-on",
                        price: Number(item.addOn.price ?? 0),
                        quantity: Number(item.quantity) || 1,
                    })),
            );
        }

        if (items.length === 0) return;

        // value = total of cart contents (discounted cake prices + add-on prices)
        const value = items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0,
        );

        window.dataLayer = window.dataLayer || [];

        window.dataLayer.push({
            ecommerce: null,
        });

        window.dataLayer.push({
            event: "view_cart",
            ecommerce: {
                currency: "KWD",
                value: Number(value.toFixed(3)),
                items,
            },
        });
    }, [cartData, language]);
};

export default useViewCart;
