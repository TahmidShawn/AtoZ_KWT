// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { useLocation, useNavigate } from "react-router";
// import { toast } from "sonner";

// import api from "@/api/axios";
// import useAuth from "@/hooks/useAuth";
// import { useLanguage } from "@/context/LanguageContext";

// const useAddToCart = () => {
//     const queryClient = useQueryClient();
//     const navigate = useNavigate();
//     const location = useLocation();
//     const { isAuthenticated, user } = useAuth();
//     const { language } = useLanguage();
//     const isArabic = language === "ar";

//     const canAddToCart = isAuthenticated && user?.role === "user";

//     const mutation = useMutation({
//         mutationFn: async ({ cakeId, quantity }) => {
//             const response = await api.post("/cart/items", {
//                 cakeId,
//                 quantity,
//             });

//             return response.data;
//         },
//         onSuccess: () => {
//             queryClient.invalidateQueries({ queryKey: ["cart"] });

//             toast.success(
//                 isArabic ? "تمت إضافة الكعكة إلى السلة" : "Cake added to cart",
//             );
//         },
//         onError: (error) => {
//             toast.error(
//                 error?.response?.data?.message ||
//                     (isArabic
//                         ? "تعذر إضافة الكعكة إلى السلة"
//                         : "Failed to add cake to cart"),
//             );
//         },
//     });

//     const addToCart = (cakeId, quantity = 1) => {
//         if (!isAuthenticated) {
//             toast.error(
//                 isArabic
//                     ? "يرجى تسجيل الدخول لإضافة الكعكة إلى السلة"
//                     : "Please log in to add cakes to your cart",
//             );

//             navigate("/auth/login", {
//                 replace: true,
//                 state: { from: location },
//             });
//             return;
//         }

//         if (!canAddToCart) {
//             toast.error(
//                 isArabic
//                     ? "التسوق متاح لحسابات العملاء فقط"
//                     : "Shopping is available for customer accounts only",
//             );

//             return;
//         }

//         mutation.mutate({ cakeId, quantity });
//     };

//     return {
//         addToCart,
//         isPending: mutation.isPending,
//         pendingCakeId: mutation.variables?.cakeId,
//     };
// };

// export default useAddToCart;

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import api from "@/api/axios";
import useAuth from "@/hooks/useAuth";
import { useLanguage } from "@/context/LanguageContext";
import { addGuestCartItem } from "@/utils/guestCart";

const useAddToCart = () => {
    const queryClient = useQueryClient();
    const { isAuthenticated, user } = useAuth();
    const { language } = useLanguage();
    const isArabic = language === "ar";
    const [guestPendingCakeId, setGuestPendingCakeId] = useState(null);

    const isCustomer = isAuthenticated && user?.role === "user";
    const isGuest = !isAuthenticated;
    const canAddToCart = isCustomer || isGuest;

    const mutation = useMutation({
        mutationFn: async ({ cakeId, quantity }) => {
            const response = await api.post("/cart/items", {
                cakeId,
                quantity,
            });

            return response.data;
        },

        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["cart"] });

            const { product, quantity } = variables;

            if (product && typeof window !== "undefined") {
                const price = Number(
                    product.discountedPrice ??
                        (
                            Number(product.price) *
                            (1 - Number(product.discountPercentage || 0) / 100)
                        ).toFixed(3),
                );

                window.dataLayer = window.dataLayer || [];
                window.dataLayer.push({ ecommerce: null });
                window.dataLayer.push({
                    event: "add_to_cart",
                    ecommerce: {
                        currency: "KWD",
                        value: Number((price * quantity).toFixed(3)),
                        items: [
                            {
                                item_id: String(product._id),
                                item_name: product.name?.en || "Unknown cake",
                                item_category:
                                    product.category?.name?.en || undefined,
                                price,
                                quantity,
                            },
                        ],
                    },
                });
            }

            toast.success(
                isArabic ? "تمت إضافة الكعكة إلى السلة" : "Cake added to cart",
            );
        },

        onError: (error) => {
            toast.error(
                error?.response?.data?.message ||
                    (isArabic
                        ? "تعذر إضافة الكعكة إلى السلة"
                        : "Failed to add cake to cart"),
            );
        },
    });

    const trackAddToCart = (product, quantity) => {
        if (!product || typeof window === "undefined") return;

        const price = Number(
            product.discountedPrice ??
                (
                    Number(product.price) *
                    (1 - Number(product.discountPercentage || 0) / 100)
                ).toFixed(3),
        );

        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ ecommerce: null });
        window.dataLayer.push({
            event: "add_to_cart",
            ecommerce: {
                currency: "KWD",
                value: Number((price * quantity).toFixed(3)),
                items: [
                    {
                        item_id: String(product._id),
                        item_name: product.name?.en || "Unknown cake",
                        item_category: product.category?.name?.en || undefined,
                        price,
                        quantity,
                    },
                ],
            },
        });
    };

    const addToCart = (cakeId, quantity = 1, product = null) => {
        if (!canAddToCart) {
            toast.error(
                isArabic
                    ? "التسوق متاح لحسابات العملاء فقط"
                    : "Shopping is available for customer accounts only",
            );
            return;
        }

        if (isGuest) {
            try {
                setGuestPendingCakeId(cakeId);
                addGuestCartItem(cakeId, quantity, product);
                trackAddToCart(product, quantity);
                toast.success(
                    isArabic ? "تمت إضافة الكعكة إلى السلة" : "Cake added to cart",
                );
            } catch {
                toast.error(
                    isArabic
                        ? "تعذر إضافة الكعكة إلى السلة"
                        : "Failed to add cake to cart",
                );
            } finally {
                setGuestPendingCakeId(null);
            }
            return;
        }

        mutation.mutate({ cakeId, quantity, product });
    };

    return {
        addToCart,
        isPending: mutation.isPending || Boolean(guestPendingCakeId),
        pendingCakeId: mutation.variables?.cakeId || guestPendingCakeId,
    };
};

export default useAddToCart;
