import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import {
    CalendarDays,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    CreditCard,
    Loader2,
    MapPin,
    ShoppingBag,
    Sparkles,
    TicketPercent,
    Wallet,
    Zap,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageTitle } from "@/components/shared/PageTitle";

import useGet from "@/hooks/useGet";
import usePost from "@/hooks/usePost";
import useAddShippingInfo from "@/hooks/useAddShippingInfo";
import useAddPaymentInfo from "@/hooks/useAddPaymentInfo";
import usePurchase from "@/hooks/usePurchase";
import useAuth from "@/hooks/useAuth";
import { useLanguage } from "@/context/LanguageContext";
import { getCouponErrorMessage } from "@/utils/couponMessages";
import { readGuestCart, removeGuestCartItems } from "@/utils/guestCart";

/* ------------------------------------------------------------------ */
/* DATA                                                                */
/* ------------------------------------------------------------------ */

const KUWAIT_LOCATIONS = {
    Ahmadi: [
        "Ahmadi", "Abu Halifa", "Al-Fintas", "Al-Maqwa",
        "Ali Sabah Al-Salem - Umm Al Hayman", "Dhaher", "East Al Ahmadi",
        "Eqaila", "Fahad Al-Ahmad", "Fahaheel", "Hadiya", "Jaber Al-Ali",
        "Mahboula", "Mangaf", "Middle of Ahmadi", "Mina Abdullah",
        "North Ahmadi", "Riqqa", "Sabah Al Ahmad 5", "Sabah Al Ahmad 6",
        "Sabah Al Ahmad Investment", "Sabah Al Ahmad Services",
        "Sabah Al-Ahmad 1", "Sabah Al-Ahmad 2", "Sabah Al-Ahmad 3",
        "Sabah Al-Ahmad 4", "Sabahiya", "South of Al Ahmadi", "South-Sabahiya",
    ],
    Farwaniya: [
        "Abbasiya", "Abdullah Al Mubarak Al Sabah",
        "Abdullah Al-Mubarak - West Jleeb", "Abraq Khaitan", "Airport",
        "Al-Shadadiya", "Andalus", "Ardhiya 4", "Ardhiya 6",
        "Ardhiya Herafiya", "Ardiya Small Industrial", "Ardiya Storage Zone",
        "Ashbeliah", "Dhajeej", "Farwaniya", "Firdous", "Ishbiliya",
        "Jleeb Al-Shuyoukh", "Khaitan", "Kuwait International Airport",
        "Omariya", "Rabia", "Rai", "Rehab", "Rigai", "Sabah Al Nasser",
        "Sabah Al-Salem University City", "Sheikh Saad Aviation Terminal",
        "South Abdullah Almubarak", "South Khaitan - Exhibits",
        "West Abdullah Al-Mubarak",
    ],
    Hawalli: [
        "Al-Siddeeq", "Anjafa", "Bayan", "Hawalli", "Hitteen", "Jabriya",
        "Maidan Hawalli", "Ministries Area", "Mishrif", "Mubarak Al-Abdullah",
        "Rumathiya", "Salam", "Salmiya", "Salwa", "Shaab", "Shuhada", "Zahra",
    ],
    Jahra: [
        "Amghara Industrial", "Agricultural Sulaibiya",
        "Al Jahraa New Hospital", "Jahra", "Jahra Industrial 1", "Kabd",
        "Naeem", "Nahdha", "Nasseem", "North West Jahra", "Old Jahra",
        "Oyoun", "Qairawan", "Qasr", "Saad Al Abdullah",
        "Sulaibiya Agricultural", "Sulaibiya Industrial 1",
        "Sulaibiya Industrial 2", "Sulaibiya Industrial 3",
        "Sulaibiya Residential", "Taima", "Waha",
    ],
    "Al Asimah": [
        "Abdulla Al-Salem", "Adailiya", "Al Amiri Hospital", "Al Hamra Tower",
        "Al Soor Gardens - Block 1", "Al Soor Gardens - Block 2",
        "Al Soor Gardens - Block 3", "Al Soor Gardens - Block 4",
        "Badriya Al-Ahmad Chemo Center", "Bneid Al Qar", "Crystal Tower",
        "Daiya", "Dasma", "Dasman", "Doha", "Faiha", "Granada", "Health Area",
        "Jaber Al Ahmad", "Khaldiya", "Kifan", "Kuwait City", "Mansouriya",
        "Mirqab", "Mubarakiya", "Nahda", "National Bank of Kuwait",
        "North West Al-Sulaibikhat", "Nuzha", "Qadsiya", "Qibla", "Qortuba",
        "Rawda", "Salhiya", "Sawaber", "Shamiya", "Sharq", "Shuwaikh",
        "Shuwaikh Administrative", "Shuwaikh Educational",
        "Shuwaikh Industrial 1", "Shuwaikh Industrial 2",
        "Shuwaikh Industrial 3", "Shuwaikh Medical", "Shuwaikh Port",
        "Shuwaikh Residential", "Sulaibikhat", "Sulaibikhat Cemetery",
        "Surra", "Yarmouk",
    ],
    "Mubarak Al-Kabeer": [
        "Abu Ftaira", "Abu Hassaniah", "Al Masayel", "Al Qurain Markets",
        "Al-Adan", "Al-Fnaitees", "Al-Qurain", "Al-Qusour", "Messila",
        "Mubarak Al-Kabeer", "Sabah Al-Salem", "South Wista",
        "Subhan Industrial", "West Abu Ftirah Hirafiya", "Wista",
    ],
};

const governorates = Object.keys(KUWAIT_LOCATIONS);

const TIME_SLOTS = [
    { value: "10:00-12:00", label: "10:00 AM - 12:00 PM", labelAr: "10:00 ص - 12:00 م" },
    { value: "12:00-14:00", label: "12:00 PM - 02:00 PM", labelAr: "12:00 م - 02:00 م" },
    { value: "14:00-16:00", label: "02:00 PM - 04:00 PM", labelAr: "02:00 م - 04:00 م" },
    { value: "16:00-18:00", label: "04:00 PM - 06:00 PM", labelAr: "04:00 م - 06:00 م" },
    { value: "18:00-20:00", label: "06:00 PM - 08:00 PM", labelAr: "06:00 م - 08:00 م" },
    { value: "20:00-22:00", label: "08:00 PM - 10:00 PM", labelAr: "08:00 م - 10:00 م" },
];

const getSlotLabel = (value, isArabic = false) => {
    const slot = TIME_SLOTS.find((s) => s.value === value);
    if (!slot) return value;
    return isArabic ? slot.labelAr : slot.label;
};

const FIELD_LIMITS = {
    fullNameMin: 1,
    fullName: 30,
    block: 50,
    street: 150,
    building: 50,
    apartmentNo: 50,
    notes: 300,
};

const formatPrice = (price) => `${Number(price || 0).toFixed(3)} KWD`;

const MAX_SCHEDULE_DAYS = 60;
const KUWAIT_OFFSET_MS = 3 * 60 * 60 * 1000;
const MIN_ONLINE_TOTAL = 0.1;

const kuwaitDate = (offsetDays = 0) =>
    new Date(Date.now() + KUWAIT_OFFSET_MS + offsetDays * 86400000)
        .toISOString()
        .slice(0, 10);

const parseDateKey = (key) => new Date(`${key}T00:00:00Z`);

const pad2 = (value) => String(value).padStart(2, "0");

const formatLongDate = (key, locale) =>
    parseDateKey(key).toLocaleDateString(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });

const extractKuwaitLocalNumber = (phone = "") => {
    let digits = String(phone).replace(/\D/g, "");
    if (digits.startsWith("00965")) digits = digits.slice(5);
    else if (digits.startsWith("965") && digits.length > 8) digits = digits.slice(3);
    return digits.slice(0, 8);
};

const normalizeKuwaitPhone = (phone = "") => {
    const local = extractKuwaitLocalNumber(phone);
    return local ? `+965${local}` : "";
};

const isValidKuwaitPhone = (phone = "") =>
    /^[2-9]\d{7}$/.test(extractKuwaitLocalNumber(phone));

const normalizeEmail = (value = "") => String(value).trim().toLowerCase();

/* ------------------------------------------------------------------ */
/* STEPS                                                               */
/* ------------------------------------------------------------------ */

const getSteps = (isArabic) => [
    { key: "details", label: isArabic ? "العنوان والتوصيل" : "Address & Delivery" },
    { key: "payment", label: isArabic ? "الدفع" : "Payment" },
];

const STEP_INDEX = { details: 0, payment: 1 };

/* ------------------------------------------------------------------ */
/* MAIN                                                                */
/* ------------------------------------------------------------------ */

const Checkout = () => {
    const { language } = useLanguage();
    const isArabic = language === "ar";
    const dateLocale = isArabic ? "ar-KW" : "en-GB";
    const location = useLocation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { user, isAuthenticated } = useAuth();

    const isGuest = !isAuthenticated;

    const STEPS = useMemo(() => getSteps(isArabic), [isArabic]);

    const navState = location.state || {};
    const selectedCakeIds = useMemo(
        () => navState.cakeIds ?? [],
        [navState.cakeIds],
    );
    const stateItems = Array.isArray(navState.items) ? navState.items : [];
    const stateCartItems = Array.isArray(navState.cartItems) ? navState.cartItems : [];
    const stateAddOns = Array.isArray(navState.selectedAddOns) ? navState.selectedAddOns : [];
    const stateAddOnItems = Array.isArray(navState.addOnItems) ? navState.addOnItems : [];

    const [guestEmail, setGuestEmail] = useState("");
    const [address, setAddress] = useState({ phone: "" });
    const [savedAddress, setSavedAddress] = useState(null);
    const [deliveryType, setDeliveryType] = useState("now");
    const [scheduledDate, setScheduledDate] = useState("");
    const [scheduledTimeSlot, setScheduledTimeSlot] = useState("");
    const [paymentMethod, setPaymentMethod] = useState(null);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [placedOrder, setPlacedOrder] = useState(null);
    const [step, setStep] = useState("details");
    const [couponCode, setCouponCode] = useState(navState.couponCode || "");
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponError, setCouponError] = useState("");
    const autoAppliedCouponKey = useRef("");

    useEffect(() => {
        if (isGuest) {
            setPaymentMethod("online");
        }
    }, [isGuest]);

    const minDateKey = useMemo(() => kuwaitDate(1), []);
    const maxDateKey = useMemo(() => kuwaitDate(MAX_SCHEDULE_DAYS), []);

    const shouldFetchServerCart = isAuthenticated && selectedCakeIds.length > 0 && !stateCartItems.length;

    const {
        data: cartResponse,
        isLoading: isCartLoading,
        isError: isCartError,
    } = useGet({
        url: "/cart",
        queryKey: ["cart"],
        retry: false,
        enabled: shouldFetchServerCart,
    });

    const { mutate: createOrder, isPending: isCreatingOrder } = usePost({
        url: "/order",
    });

    const { mutate: validateCoupon, isPending: isApplyingCoupon } = usePost({
        url: "/coupons/apply",
    });

    const { mutate: createPayment, isPending: isCreatingPayment } = usePost({
        url: "/payments",
    });

    const trackAddShippingInfo = useAddShippingInfo();
    const trackAddPaymentInfo = useAddPaymentInfo();

    usePurchase({
        order: placedOrder,
        customerInfo: {
            email: normalizeEmail(isAuthenticated ? user?.email : guestEmail),
            firstName: savedAddress?.fullName ? savedAddress.fullName.split(" ")[0] : "",
            lastName: savedAddress?.fullName ? savedAddress.fullName.split(" ").slice(1).join(" ") : "",
            phone: savedAddress?.phone || "",
        },
        orderCount: 0,
    });

    /* ---------------- derived cart ---------------- */

    const serverOrderItems = useMemo(() => {
        const cartItems = cartResponse?.data?.items ?? [];
        return cartItems
            .filter((item) => {
                const cakeId = typeof item.cake === "object" ? item.cake?._id : item.cake;
                return selectedCakeIds.includes(String(cakeId));
            })
            .map((item) => {
                const cake = item.cake;
                if (!cake || typeof cake !== "object") return null;
                const imageUrl =
                    typeof cake.images?.[0] === "string"
                        ? cake.images[0]
                        : cake.images?.[0]?.url;
                const originalPrice = Number(cake.price ?? 0);
                const discountedPrice =
                    cake.discountedPrice !== undefined
                        ? Number(cake.discountedPrice)
                        : originalPrice;
                return {
                    id: String(cake._id),
                    name: cake.name,
                    imageUrl,
                    price: originalPrice,
                    discountedPrice,
                    quantity: Number(item.quantity || 1),
                };
            })
            .filter(Boolean);
    }, [cartResponse, selectedCakeIds]);

    const serverOrderAddOns = useMemo(() => {
        const cartAddOns = cartResponse?.data?.addOns ?? [];
        return cartAddOns
            .map((item) => {
                const addOn = item.addOn;
                if (!addOn || typeof addOn !== "object") return null;
                return {
                    id: String(addOn._id),
                    name: addOn.name,
                    imageUrl: addOn.imageUrl,
                    price: Number(addOn.price ?? 0),
                    quantity: Number(item.quantity || 1),
                };
            })
            .filter(Boolean);
    }, [cartResponse]);

    const navOrderItems = useMemo(() => {
        if (stateCartItems.length) {
            return stateCartItems
                .map((item) => {
                    const cake = item.cake || item.product || item;
                    const id = String(cake?._id || cake?.id || item.cakeId || item.id || "");
                    if (!id) return null;
                    const imageUrl =
                        typeof cake?.images?.[0] === "string"
                            ? cake.images[0]
                            : cake?.images?.[0]?.url || cake?.imageUrl || cake?.image;
                    const originalPrice = Number(cake?.price ?? item.price ?? 0);
                    const discountedPrice = Number(cake?.discountedPrice ?? item.discountedPrice ?? originalPrice);
                    return {
                        id,
                        name: cake?.name || item.name,
                        imageUrl,
                        price: originalPrice,
                        discountedPrice,
                        quantity: Number(item.quantity || 1),
                    };
                })
                .filter(Boolean);
        }

        if (stateItems.length) {
            return stateItems
                .map((item) => ({
                    id: String(item.cakeId || item.id || ""),
                    name: item.name,
                    imageUrl: item.imageUrl || item.image,
                    price: Number(item.price ?? item.discountedPrice ?? 0),
                    discountedPrice: Number(item.discountedPrice ?? item.price ?? 0),
                    quantity: Number(item.quantity || 1),
                }))
                .filter((i) => i.id);
        }

        if (isGuest) {
            const guestCart = readGuestCart();
            return (guestCart.items || [])
                .map((item) => {
                    const cake = item.product || item;
                    const id = String(item.cakeId || cake?._id || cake?.id || "");
                    if (!id) return null;
                    const imageUrl =
                        typeof cake?.images?.[0] === "string"
                            ? cake.images[0]
                            : cake?.images?.[0]?.url || cake?.imageUrl || cake?.image;
                    const originalPrice = Number(cake?.price ?? 0);
                    const discountedPrice = Number(cake?.discountedPrice ?? originalPrice);
                    return {
                        id,
                        name: cake?.name,
                        imageUrl,
                        price: originalPrice,
                        discountedPrice,
                        quantity: Number(item.quantity || 1),
                    };
                })
                .filter(Boolean);
        }

        return [];
    }, [stateCartItems, stateItems, isGuest]);

    const navOrderAddOns = useMemo(() => {
        if (stateAddOnItems.length) {
            return stateAddOnItems
                .map((item) => {
                    const addOn = item.addOn || item;
                    const id = String(addOn?._id || addOn?.id || item.addOnId || item.id || "");
                    if (!id) return null;
                    return {
                        id,
                        name: addOn?.name || item.name,
                        imageUrl: addOn?.imageUrl || addOn?.image,
                        price: Number(addOn?.price ?? item.price ?? 0),
                        quantity: Number(item.quantity || 1),
                    };
                })
                .filter(Boolean);
        }

        if (stateAddOns.length) {
            return stateAddOns
                .map((item) => ({
                    id: String(item.addOnId || item.id || ""),
                    name: item.name,
                    imageUrl: item.imageUrl || item.image,
                    price: Number(item.price ?? 0),
                    quantity: Number(item.quantity || 1),
                }))
                .filter((i) => i.id);
        }

        if (isGuest) {
            const guestCart = readGuestCart();
            return (guestCart.addOns || [])
                .map((item) => {
                    const addOn = item.addOn || item;
                    const id = String(item.addOnId || addOn?._id || addOn?.id || "");
                    if (!id) return null;
                    return {
                        id,
                        name: addOn?.name,
                        imageUrl: addOn?.imageUrl || addOn?.image,
                        price: Number(addOn?.price ?? 0),
                        quantity: Number(item.quantity || 1),
                    };
                })
                .filter(Boolean);
        }

        return [];
    }, [stateAddOnItems, stateAddOns, isGuest]);

    const orderItems = navOrderItems.length || isGuest || stateCartItems.length || stateItems.length ? navOrderItems : serverOrderItems;
    const orderAddOns = navOrderAddOns.length || isGuest || stateAddOnItems.length || stateAddOns.length ? navOrderAddOns : serverOrderAddOns;

    const effectiveCakeIds = useMemo(() => {
        if (selectedCakeIds.length) return selectedCakeIds.map(String);
        return orderItems.map((i) => i.id);
    }, [selectedCakeIds, orderItems]);

    const cakesTotal = useMemo(
        () => orderItems.reduce((t, i) => t + Number(i.discountedPrice ?? i.price ?? 0) * Number(i.quantity || 1), 0),
        [orderItems],
    );
    const addOnsTotal = useMemo(
        () => orderAddOns.reduce((t, i) => t + Number(i.price ?? 0) * Number(i.quantity || 1), 0),
        [orderAddOns],
    );
    const subtotal = useMemo(() => cakesTotal + addOnsTotal, [cakesTotal, addOnsTotal]);
    const cakesCount = useMemo(
        () => orderItems.reduce((t, i) => t + Number(i.quantity || 1), 0),
        [orderItems],
    );
    const addOnsCount = useMemo(
        () => orderAddOns.reduce((t, i) => t + Number(i.quantity || 1), 0),
        [orderAddOns],
    );
    const itemsCount = useMemo(() => cakesCount + addOnsCount, [cakesCount, addOnsCount]);
    const deliveryFee = 0;
    const discount = useMemo(
        () => orderItems.reduce((t, i) => t + Math.max(0, Number(i.price ?? 0) - Number(i.discountedPrice ?? i.price ?? 0)) * Number(i.quantity || 1), 0),
        [orderItems],
    );
    const couponSubtotal = Number(appliedCoupon?.subtotal ?? subtotal);
    const couponDiscount = Number(appliedCoupon?.discountAmount ?? 0);
    const totalPrice = useMemo(
        () => Math.max(0, couponSubtotal + deliveryFee - couponDiscount),
        [couponSubtotal, deliveryFee, couponDiscount],
    );

    const handleApplyCoupon = useCallback((requestedCode = couponCode) => {
        const code = requestedCode.trim();
        const customerEmail = normalizeEmail(
            isAuthenticated ? user?.email : guestEmail,
        );

        if (!code) {
            setCouponError(
                isArabic
                    ? "أدخل رمز القسيمة أولاً."
                    : "Enter a coupon code first.",
            );
            return;
        }

        if (effectiveCakeIds.length === 0) {
            setCouponError(
                isArabic
                    ? "لا توجد منتجات لتطبيق القسيمة عليها."
                    : "There are no items to apply this coupon to.",
            );
            return;
        }

        const couponItems = effectiveCakeIds.map((cakeId) =>
            orderItems.find(
                (item) => String(item.id) === String(cakeId),
            ),
        );
        if (couponItems.some((item) => !item)) {
            setCouponError(
                isArabic
                    ? "تعذر التحقق من المنتجات المختارة."
                    : "Unable to verify the selected items.",
            );
            return;
        }

        setCouponError("");
        validateCoupon(
            {
                code,
                ...(customerEmail ? { customerEmail } : {}),
                items: effectiveCakeIds.map((cakeId, index) => ({
                    cakeId,
                    quantity: Number(couponItems[index].quantity || 1),
                })),
                addOns: orderAddOns.map((item) => ({
                    addOnId: item.id,
                    quantity: Number(item.quantity || 1),
                })),
            },
            {
                onSuccess: (response) => {
                    const coupon = response?.data;
                    if (
                        !coupon?.couponCode ||
                        !Number.isFinite(Number(coupon.subtotal)) ||
                        !Number.isFinite(Number(coupon.discountAmount))
                    ) {
                        setAppliedCoupon(null);
                        setCouponError(
                            isArabic
                                ? "تعذر التحقق من القسيمة."
                                : "Unable to verify this coupon.",
                        );
                        return;
                    }

                    setAppliedCoupon(coupon);
                    setCouponCode(coupon.couponCode);
                    setCouponError("");
                },
                onError: (error) => {
                    setCouponError(getCouponErrorMessage(error, isArabic));
                    setAppliedCoupon(null);
                },
            },
        );
    }, [
        couponCode,
        effectiveCakeIds,
        guestEmail,
        isArabic,
        isAuthenticated,
        orderAddOns,
        orderItems,
        validateCoupon,
        user?.email,
    ]);

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponCode("");
        setCouponError("");
    };

    useEffect(() => {
        const code = String(navState.couponCode || "").trim();
        const customerEmail = normalizeEmail(
            isAuthenticated ? user?.email : guestEmail,
        );
        const requestKey = `${code}:${customerEmail}`;
        if (
            !code ||
            !customerEmail ||
            (!isAuthenticated && !/^\S+@\S+\.\S+$/.test(customerEmail)) ||
            effectiveCakeIds.length === 0 ||
            (shouldFetchServerCart && (isCartLoading || isCartError)) ||
            autoAppliedCouponKey.current === requestKey
        ) {
            return;
        }

        const couponItems = effectiveCakeIds.map((cakeId) =>
            orderItems.find(
                (item) => String(item.id) === String(cakeId),
            ),
        );
        if (couponItems.some((item) => !item)) {
            return;
        }

        autoAppliedCouponKey.current = requestKey;
        validateCoupon(
            {
                code,
                ...(customerEmail ? { customerEmail } : {}),
                items: effectiveCakeIds.map((cakeId, index) => ({
                    cakeId,
                    quantity: Number(couponItems[index].quantity || 1),
                })),
                addOns: orderAddOns.map((item) => ({
                    addOnId: item.id,
                    quantity: Number(item.quantity || 1),
                })),
            },
            {
                onSuccess: (response) => {
                    const coupon = response?.data;
                    if (
                        !coupon?.couponCode ||
                        !Number.isFinite(Number(coupon.subtotal)) ||
                        !Number.isFinite(Number(coupon.discountAmount))
                    ) {
                        setAppliedCoupon(null);
                        setCouponError(
                            isArabic
                                ? "تعذر التحقق من القسيمة."
                                : "Unable to verify this coupon.",
                        );
                        return;
                    }

                    setAppliedCoupon(coupon);
                    setCouponCode(coupon.couponCode);
                    setCouponError("");
                },
                onError: (error) => {
                    setCouponError(getCouponErrorMessage(error, isArabic));
                    setAppliedCoupon(null);
                },
            },
        );
    }, [
        effectiveCakeIds,
        isArabic,
        isCartError,
        isCartLoading,
        guestEmail,
        isAuthenticated,
        navState.couponCode,
        orderAddOns,
        orderItems,
        shouldFetchServerCart,
        validateCoupon,
        user?.email,
    ]);

    /* ---------------- address ---------------- */

    const updateAddress = (field, value) =>
        setAddress((prev) => ({ ...prev, [field]: value }));

    const validateAndSaveAddress = () => {
        if (isGuest) {
            const email = normalizeEmail(guestEmail);
            if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
                toast.error(isArabic ? "يرجى إدخال بريد إلكتروني صحيح." : "Please enter a valid email address.");
                return false;
            }
        }

        const fullName = address.fullName?.trim();
        const localPhone = extractKuwaitLocalNumber(address.phone);
        const area = address.area?.trim();
        const block = address.block?.trim();
        const street = address.street?.trim();
        const building = address.building?.trim();
        const apartmentNo = address.apartmentNo?.trim();
        const notes = address.notes?.trim();

        if (!fullName) {
            toast.error(isArabic ? "يرجى إدخال اسمك الكامل." : "Please enter your full name.");
            return false;
        }
        if (fullName.length < FIELD_LIMITS.fullNameMin) {
            toast.error(
                isArabic
                    ? `يجب أن يكون الاسم الكامل ${FIELD_LIMITS.fullNameMin} أحرف على الأقل.`
                    : `Full name must be at least ${FIELD_LIMITS.fullNameMin} characters.`,
            );
            return false;
        }
        if (fullName.length > FIELD_LIMITS.fullName) {
            toast.error(
                isArabic
                    ? `لا يمكن أن يتجاوز الاسم الكامل ${FIELD_LIMITS.fullName} حرفًا.`
                    : `Full name cannot exceed ${FIELD_LIMITS.fullName} characters.`,
            );
            return false;
        }
        if (!localPhone) {
            toast.error(isArabic ? "يرجى إدخال رقم هاتفك." : "Please enter your phone number.");
            return false;
        }
        if (!isValidKuwaitPhone(localPhone)) {
            toast.error(
                isArabic
                    ? "يرجى إدخال رقم هاتف كويتي صحيح مكون من 8 أرقام."
                    : "Please enter a valid 8-digit Kuwait phone number.",
            );
            return false;
        }
        if (!address.governorate) {
            toast.error(isArabic ? "يرجى اختيار محافظتك." : "Please select your governorate.");
            return false;
        }
        if (!area) {
            toast.error(isArabic ? "يرجى اختيار منطقتك." : "Please select your area.");
            return false;
        }
        if (!KUWAIT_LOCATIONS[address.governorate]?.includes(area)) {
            toast.error(
                isArabic
                    ? "المنطقة المختارة لا تنتمي إلى هذه المحافظة."
                    : "Selected area does not belong to this governorate.",
            );
            return false;
        }
        const shippingAddress = {
            fullName,
            phone: normalizeKuwaitPhone(localPhone),
            governorate: address.governorate,
            area,
            ...(block ? { block } : {}),
            ...(street ? { street } : {}),
            ...(building ? { building } : {}),
            ...(apartmentNo ? { apartmentNo } : {}),
            ...(notes ? { notes } : {}),
        };

        setSavedAddress(shippingAddress);

        trackAddShippingInfo({
            address: shippingAddress,
            cartItems: orderItems,
            selectedAddOnItems: orderAddOns,
            totalPrice,
        });

        return true;
    };

    /* ---------------- payment / order ---------------- */

    const handlePaymentMethodSelect = (method) => {
        if (isGuest && method === "cash_on_delivery") {
            toast.error(
                isArabic
                    ? "الدفع عند الاستلام متاح للمستخدمين المسجلين فقط. يرجى تسجيل الدخول أو استخدام الدفع الإلكتروني."
                    : "Cash on delivery is available only for signed-in customers. Please sign in or use online payment.",
            );
            setPaymentMethod("online");
            return;
        }
        setPaymentMethod(method);
        trackAddPaymentInfo({
            paymentMethod: method,
            cartItems: orderItems,
            selectedAddOnItems: orderAddOns,
            totalPrice,
        });
    };

    const handlePlaceOrder = () => {
        if (!savedAddress) {
            return toast.error(isArabic ? "يرجى إضافة عنوان التوصيل." : "Please add a delivery address.");
        }
        if (!paymentMethod) {
            return toast.error(isArabic ? "يرجى اختيار طريقة الدفع." : "Please select a payment method.");
        }

        const email = normalizeEmail(isAuthenticated ? user?.email : guestEmail);
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            return toast.error(isArabic ? "يرجى إدخال بريد إلكتروني صحيح." : "Please enter a valid email address.");
        }

        if (deliveryType === "scheduled") {
            if (!scheduledDate) {
                return toast.error(isArabic ? "يرجى اختيار تاريخ التوصيل." : "Please select a delivery date.");
            }
            if (scheduledDate < minDateKey || scheduledDate > maxDateKey) {
                return toast.error(
                    isArabic
                        ? `يجب أن يكون تاريخ التوصيل بين الغد و ${MAX_SCHEDULE_DAYS} يومًا من الآن.`
                        : `Delivery date must be between tomorrow and ${MAX_SCHEDULE_DAYS} days from now.`,
                );
            }
            if (!scheduledTimeSlot) {
                return toast.error(isArabic ? "يرجى اختيار وقت التوصيل." : "Please select a delivery time.");
            }
        }

        if (!effectiveCakeIds.length) {
            toast.error(isArabic ? "لم يتم اختيار كعكات للدفع." : "No cakes selected for checkout.");
            navigate("/cart");
            return;
        }

        if (isGuest && paymentMethod === "cash_on_delivery") {
            return toast.error(
                isArabic
                    ? "الدفع عند الاستلام متاح للمستخدمين المسجلين فقط."
                    : "Cash on delivery is available only for signed-in customers.",
            );
        }

        if (paymentMethod === "online" && totalPrice < MIN_ONLINE_TOTAL) {
            return toast.error(
                isGuest
                    ? isArabic
                        ? "يتطلب الدفع الإلكتروني 0.100 د.ك كحد أدنى. يرجى إضافة عناصر إلى الطلب (الدفع عند الاستلام متاح للمستخدمين المسجلين فقط)."
                        : "Online payment needs a minimum of 0.100 KWD. Please add items to your order (cash on delivery is available only for signed-in customers)."
                    : isArabic
                      ? "يتطلب الدفع الإلكتروني 0.100 د.ك كحد أدنى. يرجى إضافة عناصر أو اختيار الدفع عند الاستلام."
                      : "Online payment needs a minimum of 0.100 KWD. Please add items or choose cash on delivery.",
            );
        }

        const payload = {
            customerEmail: email,
            cakeIds: effectiveCakeIds,
            items: effectiveCakeIds.map((id) => {
                const item = orderItems.find((i) => String(i.id) === String(id));
                return { cakeId: id, quantity: Number(item?.quantity || 1) };
            }),
            addOns: orderAddOns.map((item) => ({
                addOnId: item.id,
                quantity: Number(item.quantity || 1),
            })),
            ...(appliedCoupon?.couponCode
                ? { couponCode: appliedCoupon.couponCode }
                : {}),
            shippingAddress: savedAddress,
            paymentMethod,
            deliveryType,
            ...(deliveryType === "scheduled"
                ? { scheduledDate, scheduledTimeSlot }
                : {}),
        };

        createOrder(payload, {
            onSuccess: (response) => {
                const order = response?.data;
                if (!order?._id) {
                    return toast.error(
                        isArabic
                            ? "تم إنشاء الطلب، لكن معرّف الطلب مفقود."
                            : "Order was created, but the order ID is missing.",
                    );
                }

                if (paymentMethod === "cash_on_delivery") {
                    setPlacedOrder(order);
                    setOrderPlaced(true);
                    if (isAuthenticated) {
                        queryClient.invalidateQueries({ queryKey: ["cart"] });
                    } else {
                        removeGuestCartItems(
                            effectiveCakeIds,
                            orderAddOns.map((i) => i.id),
                        );
                    }
                    return toast.success(
                        response?.message ||
                            (isArabic ? "تم تقديم الطلب بنجاح." : "Order placed successfully."),
                    );
                }

                createPayment(
                    { orderId: order._id, customerEmail: email },
                    {
                        onSuccess: (paymentResponse) => {
                            const paymentUrl = paymentResponse?.data?.paymentUrl;
                            if (!paymentUrl) {
                                return toast.error(
                                    isArabic
                                        ? "تم إنشاء الدفع، لكن رابط الدفع مفقود."
                                        : "Payment was created, but the payment URL is missing.",
                                );
                            }
                            window.location.href = paymentUrl;
                        },
                        onError: (error) => {
                            toast.error(
                                error?.response?.data?.message ||
                                    (isArabic
                                        ? "تعذر بدء الدفع. يرجى المحاولة مرة أخرى."
                                        : "Unable to initialize payment. Please try again."),
                            );
                        },
                    },
                );
            },
            onError: (error) => {
                const serverMessage = error?.response?.data?.message;
                const isCouponError =
                    serverMessage === "Invalid coupon code" ||
                    serverMessage === "Coupon has expired" ||
                    serverMessage === "Coupon is disabled" ||
                    serverMessage === "Coupon usage limit reached" ||
                    serverMessage === "Coupon is no longer available" ||
                    serverMessage?.startsWith(
                        "Minimum order amount not met.",
                    );

                toast.error(
                    isCouponError
                        ? getCouponErrorMessage(error, isArabic)
                        : serverMessage ||
                              (isArabic
                                  ? "تعذر تقديم الطلب. يرجى المحاولة مرة أخرى."
                                  : "Unable to place your order. Please try again."),
                );
            },
        });
    };

    /* ---------------- step navigation ---------------- */

    const goToStep = (next) => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setStep(next);
    };

    const validateDelivery = () => {
        if (deliveryType === "scheduled") {
            if (!scheduledDate) {
                toast.error(isArabic ? "يرجى اختيار تاريخ التوصيل." : "Please select a delivery date.");
                return false;
            }
            if (scheduledDate < minDateKey || scheduledDate > maxDateKey) {
                toast.error(
                    isArabic
                        ? `يجب أن يكون تاريخ التوصيل بين الغد و ${MAX_SCHEDULE_DAYS} يومًا من الآن.`
                        : `Delivery date must be between tomorrow and ${MAX_SCHEDULE_DAYS} days from now.`,
                );
                return false;
            }
            if (!scheduledTimeSlot) {
                toast.error(isArabic ? "يرجى اختيار وقت التوصيل." : "Please select a delivery time.");
                return false;
            }
        }
        return true;
    };

    const handleDetailsContinue = () => {
        if (!validateAndSaveAddress()) return;
        if (!validateDelivery()) return;
        goToStep("payment");
    };

    /* ---------------- render ---------------- */

    if (!effectiveCakeIds.length) {
        return (
            <main className="wrapper py-16 text-center md:py-24">
                <p className="text-sm text-muted-foreground">
                    {isArabic
                        ? "لم يتم اختيار عناصر للدفع. يرجى اختيار عناصر من سلتك."
                        : "No items selected for checkout. Please select items from your cart."}
                </p>
                <Button
                    type="button"
                    variant="asymmetric"
                    size="lg"
                    className="mt-4"
                    onClick={() => navigate("/cart")}
                >
                    {isArabic ? "العودة إلى السلة" : "Go to cart"}
                </Button>
            </main>
        );
    }

    if (orderPlaced) {
        return (
            <main className="wrapper py-8 md:py-14">
                <div className="mx-auto max-w-2xl border border-border bg-card p-6 text-center md:p-12">
                    <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary md:mb-5 md:size-16">
                        <ShoppingBag className="size-7 md:size-8" />
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                        {isArabic ? "تم استلام الطلب" : "Order received"}
                    </p>
                    <h1 className="mt-1.5 text-2xl font-bold tracking-tight md:mt-2 md:text-4xl">
                        {isArabic ? "تم تأكيد طلبك" : "Your order is confirmed"}
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:mt-3 md:text-base">
                        {isArabic
                            ? "تم إنشاء طلبك بنجاح. سنستمر في معالجة طلبك وفقًا للطريقة المختارة."
                            : "Your order has been created successfully. We will continue with your selected checkout option."}
                    </p>

                    {placedOrder?.deliveryType === "scheduled" && scheduledDate && (
                        <div className="mt-4 inline-flex flex-col items-center gap-1 border border-primary/20 bg-primary/5 px-4 py-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                {isArabic ? "توصيل مجدول" : "Scheduled delivery"}
                            </p>
                            <p className="text-sm font-semibold">
                                {formatLongDate(scheduledDate, dateLocale)}
                            </p>
                            {scheduledTimeSlot && (
                                <p dir="ltr" className="text-sm font-medium text-primary">
                                    {getSlotLabel(scheduledTimeSlot, isArabic)}
                                </p>
                            )}
                        </div>
                    )}

                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row md:mt-8">
                        {isAuthenticated ? (
                            <Button
                                type="button"
                                variant="asymmetric"
                                size="lg"
                                onClick={() => navigate("/dashboard/orders")}
                            >
                                {isArabic ? "عرض طلباتك" : "View your orders"}
                            </Button>
                        ) : placedOrder?.orderNumber ? (
                            <Button
                                type="button"
                                variant="asymmetric"
                                size="lg"
                                onClick={() => navigate(`/order/track/${placedOrder.orderNumber}`)}
                            >
                                {isArabic ? "تتبع الطلب" : "Track your order"}
                            </Button>
                        ) : null}
                        <Button
                            type="button"
                            variant="outline-asymmetric"
                            size="lg"
                            onClick={() => navigate("/")}
                        >
                            {isArabic ? "متابعة التسوق" : "Continue shopping"}
                        </Button>
                    </div>
                </div>
            </main>
        );
    }

    const isProcessingOrder = isCreatingOrder || isCreatingPayment;
    const currentIndex = STEP_INDEX[step];
    const isPaymentStep = step === "payment";
    const isLoading = shouldFetchServerCart ? isCartLoading : false;
    const hasError = shouldFetchServerCart ? isCartError : false;
    const isCheckoutReady = !isLoading && !hasError && itemsCount > 0;

    const placeOrderLabel = isCreatingOrder
        ? isArabic
            ? "جارٍ إنشاء الطلب..."
            : "Creating order..."
        : isCreatingPayment
          ? isArabic
              ? "جارٍ التحويل إلى الدفع..."
              : "Redirecting to payment..."
          : paymentMethod === "online"
            ? isArabic
                ? "متابعة إلى الدفع"
                : "Continue to payment"
            : isArabic
              ? "تأكيد الطلب"
              : "Place order";

    return (
        <>
            <PageTitle
                title={isArabic ? "إتمام الدفع" : "Checkout"}
                description={
                    isArabic
                        ? "أكمل الخطوات لإتمام طلبك."
                        : "Complete the steps below to place your order."
                }
            />

            <main className="wrapper py-4 md:py-8">
                <header className="mb-4 md:mb-6">
                    <div className="flex items-baseline justify-between gap-4">
                        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                            {isArabic ? "إتمام الدفع" : "Checkout"}
                        </h1>
                        <p className="text-xs font-medium text-muted-foreground md:text-sm">
                            {isArabic
                                ? `الخطوة ${currentIndex + 1} من ${STEPS.length}`
                                : `Step ${currentIndex + 1} of ${STEPS.length}`}
                        </p>
                    </div>

                    <ol className="mt-3 grid grid-cols-3 gap-2 md:gap-3">
                        {STEPS.map((s, index) => {
                            const isComplete = index < currentIndex;
                            const isCurrent = index === currentIndex;

                            return (
                                <li key={s.key}>
                                    <button
                                        type="button"
                                        disabled={!isComplete}
                                        onClick={() => isComplete && goToStep(s.key)}
                                        aria-current={isCurrent ? "step" : undefined}
                                        className={`block w-full text-left rtl:text-right ${
                                            isComplete ? "cursor-pointer" : "cursor-default"
                                        }`}
                                    >
                                        <div
                                            className={`h-1 rounded-full transition-colors ${
                                                isComplete
                                                    ? "bg-green-500"
                                                    : isCurrent
                                                      ? "bg-primary"
                                                      : "bg-border"
                                            }`}
                                        />
                                        <p
                                            className={`mt-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors md:text-xs ${
                                                isComplete
                                                    ? "text-green-700"
                                                    : isCurrent
                                                      ? "text-foreground"
                                                      : "text-muted-foreground/70"
                                            }`}
                                        >
                                            {s.label}
                                        </p>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </header>

                <div
                    className={`grid items-start gap-4 md:gap-5 ${
                        isPaymentStep ? "xl:grid-cols-[minmax(0,1fr)_380px]" : ""
                    }`}
                >
                    <div
                        className={`min-w-0 space-y-3 md:space-y-4 ${
                            !isPaymentStep ? "mx-auto w-full max-w-5xl" : ""
                        }`}
                    >
                        {step === "details" && (
                            <>
                                <section className="border border-border bg-card p-3.5 md:p-5">
                                    <SectionHeader
                                        icon={MapPin}
                                        title={isArabic ? "عنوان التوصيل" : "Delivery address"}
                                        description={
                                            isArabic
                                                ? "أين يجب أن نوصل طلبك؟"
                                                : "Where should we deliver your order?"
                                        }
                                    />

                                    <AddressForm
                                        address={address}
                                        onChange={updateAddress}
                                        isArabic={isArabic}
                                        isGuest={isGuest}
                                        guestEmail={guestEmail}
                                        onGuestEmailChange={setGuestEmail}
                                    />
                                </section>

                                <section className="border border-border bg-card p-3.5 md:p-5">
                                    <SectionHeader
                                        icon={CalendarDays}
                                        title={isArabic ? "وقت التوصيل" : "Delivery time"}
                                        description={
                                            isArabic
                                                ? "اطلب الآن أو جدولّه لتاريخ ووقت لاحق."
                                                : "Order now or schedule it for a later date and time."
                                        }
                                    />

                                    <div className="grid gap-2.5 md:grid-cols-2 md:gap-3">
                                        <PaymentCard
                                            value="now"
                                            selected={deliveryType === "now"}
                                            onSelect={setDeliveryType}
                                            icon={Zap}
                                            title={isArabic ? "اطلب الآن" : "Order now"}
                                            description={
                                                isArabic
                                                    ? "سنحضّر ونوصل طلبك في أقرب وقت ممكن."
                                                    : "We'll prepare and deliver your order as soon as possible."
                                            }
                                        />
                                        <PaymentCard
                                            value="scheduled"
                                            selected={deliveryType === "scheduled"}
                                            onSelect={setDeliveryType}
                                            icon={CalendarDays}
                                            title={isArabic ? "اطلب لوقت لاحق" : "Order for later"}
                                            description={
                                                isArabic
                                                    ? "اختر التاريخ والوقت الذي تريد التوصيل فيه."
                                                    : "Pick the date and time you want it delivered."
                                            }
                                        />
                                    </div>

                                    {deliveryType === "scheduled" && (
                                        <div className="mt-4 grid gap-4 md:grid-cols-2 md:gap-5">
                                            <div className="min-w-0 space-y-2">
                                                <label className="flex items-center gap-1.5 text-sm font-medium">
                                                    <CalendarDays className="size-4 text-primary" />
                                                    {isArabic ? "تاريخ التوصيل" : "Delivery date"}
                                                    <span className="ml-1 text-destructive">*</span>
                                                </label>

                                                <DatePicker
                                                    minKey={minDateKey}
                                                    maxKey={maxDateKey}
                                                    value={scheduledDate}
                                                    onChange={setScheduledDate}
                                                    locale={dateLocale}
                                                />

                                                <p className="text-xs text-muted-foreground">
                                                    {isArabic
                                                        ? "من الغد إلى 60 يومًا من الآن."
                                                        : "From tomorrow up to 60 days ahead."}
                                                </p>
                                            </div>

                                            <div className="min-w-0 space-y-2">
                                                <label className="flex items-center gap-1.5 text-sm font-medium">
                                                    <Clock className="size-4 text-primary" />
                                                    {isArabic ? "وقت التوصيل" : "Delivery time"}
                                                    <span className="ml-1 text-destructive">*</span>
                                                </label>

                                                <TimeSlotPicker
                                                    slots={TIME_SLOTS}
                                                    value={scheduledTimeSlot}
                                                    onChange={setScheduledTimeSlot}
                                                    isArabic={isArabic}
                                                />

                                                <p className="text-xs text-muted-foreground">
                                                    {isArabic ? "اختر فترة التوصيل." : "Choose a delivery window."}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {itemsCount > 0 && (
                                        <MiniTotalBar
                                            itemsCount={itemsCount}
                                            totalPrice={totalPrice}
                                            isArabic={isArabic}
                                        />
                                    )}

                                    <div className="mt-4 space-y-2.5">
                                        <Button
                                            type="button"
                                            variant="asymmetric"
                                            size="lg"
                                            className="h-11 w-full text-sm"
                                            onClick={handleDetailsContinue}
                                        >
                                            {isArabic ? "متابعة إلى الدفع" : "Continue to payment"}
                                            <ChevronRight className="size-4 rtl:rotate-180" />
                                        </Button>

                                        <button
                                            type="button"
                                            onClick={() => navigate("/cart")}
                                            className="mx-auto flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                                        >
                                            <ChevronLeft className="size-4 rtl:rotate-180" />
                                            {isArabic ? "العودة إلى السلة" : "Back to cart"}
                                        </button>
                                    </div>
                                </section>
                            </>
                        )}

                        {step === "payment" && (
                            <>
                                <section className="border border-border bg-card p-3.5 md:p-5">
                                    <SectionHeader
                                        icon={CreditCard}
                                        title={isArabic ? "طريقة الدفع" : "Payment method"}
                                        description={
                                            isArabic
                                                ? "اختر كيف تريد الدفع."
                                                : "Choose how you would like to pay."
                                        }
                                    />

                                    {savedAddress && (
                                        <DeliverySummary
                                            address={savedAddress}
                                            when={
                                                deliveryType === "now"
                                                    ? isArabic
                                                        ? "توصيل في أقرب وقت ممكن"
                                                        : "Deliver as soon as possible"
                                                    : scheduledDate
                                                      ? `${formatLongDate(scheduledDate, dateLocale)}${scheduledTimeSlot ? ` • ${getSlotLabel(scheduledTimeSlot, isArabic)}` : ""}`
                                                      : null
                                            }
                                            isArabic={isArabic}
                                            onEdit={() => goToStep("details")}
                                        />
                                    )}

                                    <div className="grid gap-2.5 md:grid-cols-2 md:gap-3">
                                        <PaymentCard
                                            value="online"
                                            selected={paymentMethod === "online"}
                                            onSelect={handlePaymentMethodSelect}
                                            icon={CreditCard}
                                            title={isArabic ? "الدفع الإلكتروني" : "Online payment"}
                                            description={
                                                totalPrice < MIN_ONLINE_TOTAL
                                                    ? isArabic
                                                        ? "يتطلب حد أدنى 0.100 د.ك إجمالاً."
                                                        : "Needs min. 0.100 KWD total."
                                                    : isArabic
                                                      ? "ادفع بأمان باستخدام MyFatoorah."
                                                      : "Pay securely using MyFatoorah."
                                            }
                                        />
                                        {!isGuest && (
                                            <PaymentCard
                                                value="cash_on_delivery"
                                                selected={paymentMethod === "cash_on_delivery"}
                                                onSelect={handlePaymentMethodSelect}
                                                icon={Wallet}
                                                title={isArabic ? "الدفع عند الاستلام" : "Cash on delivery"}
                                                description={
                                                    isArabic
                                                        ? "ادفع عند وصول طلبك."
                                                        : "Pay when your order arrives."
                                                }
                                            />
                                        )}
                                    </div>

                                    {isGuest && (
                                        <p className="mt-2.5 text-xs text-muted-foreground">
                                            {isArabic
                                                ? "الدفع عند الاستلام متاح للمستخدمين المسجلين فقط. يمكنك الدفع إلكترونياً كضيف، أو تسجيل الدخول لاستخدام الدفع عند الاستلام."
                                                : "Cash on delivery is available only for signed-in customers. You can pay online as a guest, or sign in to use cash on delivery."}
                                        </p>
                                    )}

                                    {totalPrice < MIN_ONLINE_TOTAL && (
                                        <p className="mt-2.5 text-xs text-muted-foreground">
                                            {isGuest
                                                ? isArabic
                                                    ? "يتطلب الدفع الإلكتروني حد أدنى 0.100 د.ك. لتقديم طلب أقل من هذا المبلغ، يرجى تسجيل الدخول واختيار الدفع عند الاستلام أو إضافة عناصر إلى طلبك."
                                                    : "Online payment needs a minimum order total of 0.100 KWD. To place an order below this amount, please sign in to use cash on delivery or add more items."
                                                : isArabic
                                                  ? "يتطلب الدفع الإلكتروني حد أدنى 0.100 د.ك. الطلبات المجانية يمكن دفعها عند الاستلام فقط."
                                                  : "Online payment needs a minimum order total of 0.100 KWD — free orders can only use cash on delivery."}
                                        </p>
                                    )}

                                    {!paymentMethod && !isGuest && (
                                        <p className="mt-2.5 text-xs text-muted-foreground">
                                            {isArabic
                                                ? "يرجى اختيار طريقة الدفع قبل تقديم طلبك."
                                                : "Please select a payment method before placing your order."}
                                        </p>
                                    )}
                                </section>

                                <section className="border border-border bg-card p-3.5 md:p-5">
                                    <SectionHeader
                                        icon={ShoppingBag}
                                        title={isArabic ? "مراجعة الطلب" : "Order review"}
                                        description={
                                            isArabic
                                                ? "راجع كعكاتك وإضافاتك قبل تقديم الطلب."
                                                : "Check your cakes and extras before placing the order."
                                        }
                                    />

                                    <CouponPanel
                                        isArabic={isArabic}
                                        couponCode={couponCode}
                                        appliedCoupon={appliedCoupon}
                                        couponError={couponError}
                                        couponSubtotal={couponSubtotal}
                                        couponDiscount={couponDiscount}
                                        totalPrice={totalPrice}
                                        isApplyingCoupon={isApplyingCoupon}
                                        isProcessingOrder={isProcessingOrder}
                                        canApply={
                                            !isLoading &&
                                            !hasError &&
                                            effectiveCakeIds.length > 0
                                        }
                                        onCodeChange={(value) => {
                                            setCouponCode(value.toUpperCase());
                                            setAppliedCoupon(null);
                                            setCouponError("");
                                        }}
                                        onApply={handleApplyCoupon}
                                        onRemove={handleRemoveCoupon}
                                    />

                                    {isLoading ? (
                                        <p className="text-sm text-muted-foreground">
                                            {isArabic
                                                ? "جارٍ تحميل العناصر المختارة..."
                                                : "Loading your selected items..."}
                                        </p>
                                    ) : hasError ? (
                                        <p className="text-sm text-destructive">
                                            {isArabic
                                                ? "تعذر تحميل العناصر المختارة. يرجى العودة إلى السلة والمحاولة مرة أخرى."
                                                : "Unable to load your selected items. Please go back to your cart and try again."}
                                        </p>
                                    ) : (
                                        <>
                                            <div className="space-y-2 md:space-y-2.5">
                                                {orderItems.map((item) => (
                                                    <OrderItem
                                                        key={item.id}
                                                        imageUrl={item.imageUrl}
                                                        name={item.name?.[language] ?? item.name?.en ?? (isArabic ? "منتج" : "Item")}
                                                        quantity={item.quantity}
                                                        price={item.discountedPrice}
                                                        originalPrice={item.price}
                                                    />
                                                ))}
                                            </div>

                                            {orderAddOns.length > 0 && (
                                                <div className="mt-3 border-t border-border pt-3 md:mt-4 md:pt-4">
                                                    <div className="mb-2 flex items-center justify-between">
                                                        <h3 className="text-sm font-semibold md:text-base">
                                                            {isArabic ? "الإضافات" : "Add-ons"}
                                                        </h3>
                                                        <span className="text-xs text-muted-foreground">
                                                            {isArabic
                                                                ? `${orderAddOns.length} إضافات`
                                                                : `${orderAddOns.length} extras`}
                                                        </span>
                                                    </div>
                                                    <div className="space-y-2 md:space-y-2.5">
                                                        {orderAddOns.map((item) => (
                                                            <OrderItem
                                                                key={item.id}
                                                                imageUrl={item.imageUrl}
                                                                name={item.name?.[language] ?? item.name?.en ?? (isArabic ? "إضافة" : "Add-on")}
                                                                quantity={item.quantity}
                                                                price={item.price}
                                                                compact
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}

                                    <div className="mt-4 space-y-2.5 md:mt-5">
                                        <div className="flex items-center justify-between border border-border bg-background px-4 py-3 xl:hidden">
                                            <span className="text-sm font-medium">
                                                {isArabic ? "الإجمالي" : "Total"}
                                            </span>
                                            <span dir="ltr" className="text-lg font-black tracking-tight text-primary">
                                                {formatPrice(totalPrice)}
                                            </span>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="asymmetric"
                                            size="lg"
                                            className="h-11 w-full text-sm"
                                            disabled={
                                                !savedAddress ||
                                                !paymentMethod ||
                                                !isCheckoutReady ||
                                                isProcessingOrder
                                            }
                                            onClick={handlePlaceOrder}
                                        >
                                            {placeOrderLabel}
                                            {!isProcessingOrder && (
                                                <ChevronRight className="size-4 rtl:rotate-180" />
                                            )}
                                        </Button>

                                        <button
                                            type="button"
                                            onClick={() => goToStep("details")}
                                            disabled={isProcessingOrder}
                                            className="mx-auto flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                                        >
                                            <ChevronLeft className="size-4 rtl:rotate-180" />
                                            {isArabic ? "العودة إلى العنوان والتوصيل" : "Back to address & delivery"}
                                        </button>
                                    </div>

                                    <p className="mt-2.5 text-center text-xs leading-relaxed text-muted-foreground">
                                        {isArabic
                                            ? "بتقديم طلبك، فإنك توافق على شروطنا وسياسة التوصيل."
                                            : "By placing your order, you agree to our terms and delivery policy."}
                                    </p>
                                </section>
                            </>
                        )}
                    </div>

                    {isPaymentStep && (
                        <aside className="xl:sticky xl:top-24">
                            <div className="overflow-hidden border border-border bg-card">
                                <div className="flex items-center justify-between gap-3 border-b border-border bg-secondary/40 px-4 py-3 md:px-5 md:py-3.5">
                                    <h2 className="text-base font-black tracking-tight md:text-lg">
                                        {isArabic ? "ملخص الطلب" : "Order summary"}
                                    </h2>
                                    {itemsCount > 0 && (
                                        <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground">
                                            {itemsCount}{" "}
                                            {isArabic
                                                ? "عنصر"
                                                : itemsCount === 1
                                                  ? "item"
                                                  : "items"}
                                        </span>
                                    )}
                                </div>

                                <div className="p-4 md:p-5">
                                    {itemsCount === 0 ? (
                                        <div className="py-4 text-center md:py-6">
                                            <ShoppingBag className="mx-auto size-8 text-muted-foreground" />
                                            <p className="mt-3 text-sm font-semibold">
                                                {isArabic
                                                    ? "لا توجد عناصر لعرضها بعد"
                                                    : "No items to show yet"}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {isArabic
                                                    ? "سيظهر تفصيل السعر هنا."
                                                    : "Your price breakdown will appear here."}
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="hidden space-y-3.5 pe-1 md:block">
                                                {orderItems.length > 0 && (
                                                    <div>
                                                        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                                                            {isArabic ? "الكعكات" : "Cakes"}
                                                        </p>
                                                        <div className="space-y-2">
                                                            {orderItems.map((item) => (
                                                                <SummaryItem
                                                                    key={item.id}
                                                                    image={item.imageUrl}
                                                                    name={item.name?.[language] ?? item.name?.en ?? (isArabic ? "منتج" : "Item")}
                                                                    quantity={item.quantity}
                                                                    unitPrice={item.discountedPrice}
                                                                    originalPrice={item.price}
                                                                    lineTotal={Number(item.discountedPrice ?? item.price ?? 0) * Number(item.quantity || 1)}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {orderAddOns.length > 0 && (
                                                    <div>
                                                        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                                                            {isArabic ? "الإضافات" : "Add-ons"}
                                                        </p>
                                                        <div className="space-y-2">
                                                            {orderAddOns.map((item) => (
                                                                <SummaryItem
                                                                    key={item.id}
                                                                    image={item.imageUrl}
                                                                    name={item.name?.[language] ?? item.name?.en ?? (isArabic ? "إضافة" : "Add-on")}
                                                                    quantity={item.quantity}
                                                                    unitPrice={item.price}
                                                                    lineTotal={Number(item.price ?? 0) * Number(item.quantity || 1)}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="my-4 hidden border-t border-dashed border-border md:block" />

                                            <div className="space-y-2 text-sm md:space-y-2.5">
                                                {orderItems.length > 0 && (
                                                    <SummaryRow
                                                        label={isArabic ? "الكعكات" : "Cakes"}
                                                        hint={isArabic ? `${cakesCount} قطعة` : `${cakesCount} pcs`}
                                                        value={cakesTotal}
                                                    />
                                                )}
                                                {orderAddOns.length > 0 && (
                                                    <SummaryRow
                                                        label={isArabic ? "الإضافات" : "Add-ons"}
                                                        hint={isArabic ? `${addOnsCount} قطعة` : `${addOnsCount} pcs`}
                                                        value={addOnsTotal}
                                                    />
                                                )}
                                                <SummaryRow
                                                    label={
                                                        isArabic
                                                            ? "المجموع الفرعي"
                                                            : "Subtotal"
                                                    }
                                                    value={couponSubtotal}
                                                />
                                                {appliedCoupon && (
                                                    <div className="flex items-center justify-between gap-4 text-sm">
                                                        <span className="text-primary">
                                                            {isArabic
                                                                ? `خصم القسيمة (${appliedCoupon.couponCode})`
                                                                : `Coupon discount (${appliedCoupon.couponCode})`}
                                                        </span>
                                                        <span
                                                            dir="ltr"
                                                            className="font-semibold text-primary"
                                                        >
                                                            -{formatPrice(
                                                                couponDiscount,
                                                            )}
                                                        </span>
                                                    </div>
                                                )}
                                                <SummaryRow
                                                    label={isArabic ? "التوصيل" : "Delivery"}
                                                    value={deliveryFee}
                                                    free={deliveryFee === 0}
                                                    isArabic={isArabic}
                                                />

                                                {deliveryType === "scheduled" && scheduledDate && (
                                                    <div className="flex items-start justify-between gap-4">
                                                        <span className="text-muted-foreground">
                                                            {isArabic ? "تاريخ التوصيل" : "Delivery date"}
                                                        </span>
                                                        <span className="text-right font-semibold">
                                                            {parseDateKey(scheduledDate).toLocaleDateString(dateLocale, {
                                                                day: "numeric",
                                                                month: "short",
                                                                year: "numeric",
                                                                timeZone: "UTC",
                                                            })}
                                                        </span>
                                                    </div>
                                                )}

                                                {deliveryType === "scheduled" && scheduledTimeSlot && (
                                                    <div className="flex items-start justify-between gap-4">
                                                        <span className="text-muted-foreground">
                                                            {isArabic ? "وقت التوصيل" : "Delivery time"}
                                                        </span>
                                                        <span dir="ltr" className="text-right font-semibold">
                                                            {getSlotLabel(scheduledTimeSlot, isArabic)}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            {discount + couponDiscount > 0 && (
                                                <div className="mt-3 flex items-center justify-between gap-3 border border-primary/20 bg-primary/10 px-3 py-2">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-primary">
                                                        <Sparkles className="size-4" />
                                                        {isArabic ? "إجمالي ما وفرته" : "Total savings"}
                                                    </div>
                                                    <span dir="ltr" className="text-sm font-black text-primary">
                                                        {formatPrice(
                                                            discount +
                                                                couponDiscount,
                                                        )}
                                                    </span>
                                                </div>
                                            )}

                                            {deliveryFee === 0 && (
                                                <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-primary">
                                                    <Check className="size-3.5" />
                                                    {isArabic
                                                        ? "لقد حصلت على توصيل مجاني."
                                                        : "You've unlocked free delivery."}
                                                </p>
                                            )}
                                        </>
                                    )}

                                    <div className="my-3.5 border-t border-border md:my-4" />

                                    <div className="flex items-end justify-between gap-4">
                                        <div>
                                            <p className="text-sm font-bold">
                                                {isArabic ? "الإجمالي" : "Total"}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                                                {isArabic ? "شامل التوصيل" : "Including delivery"}
                                            </p>
                                        </div>
                                        <span dir="ltr" className="text-xl font-black tracking-tight text-primary md:text-2xl">
                                            {formatPrice(totalPrice)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    )}
                </div>
            </main>
        </>
    );
};

/* ------------------------------------------------------------------ */
/* MINI TOTAL BAR                                                      */
/* ------------------------------------------------------------------ */

const MiniTotalBar = ({ itemsCount, totalPrice, isArabic }) => (
    <div className="mt-4 flex items-center justify-between gap-3 border border-border bg-secondary/30 px-3.5 py-2.5 md:mt-5">
        <span className="text-xs text-muted-foreground md:text-sm">
            {isArabic
                ? `${itemsCount} ${itemsCount === 1 ? "عنصر" : "عناصر"} في طلبك`
                : `${itemsCount} ${itemsCount === 1 ? "item" : "items"} in your order`}
        </span>
        <span dir="ltr" className="text-sm font-black tracking-tight text-primary md:text-base">
            {formatPrice(totalPrice)}
        </span>
    </div>
);

/* ------------------------------------------------------------------ */
/* SECTION HEADER                                                      */
/* ------------------------------------------------------------------ */

const SectionHeader = ({ icon: Icon, title, description }) => (
    <div className="mb-3 flex gap-2.5 md:mb-4">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary md:size-9">
            <Icon className="size-4" />
        </div>
        <div className="min-w-0">
            <h2 className="text-base font-bold md:text-lg">{title}</h2>
            <p className="mt-0.5 hidden text-sm text-muted-foreground md:block">{description}</p>
        </div>
    </div>
);

/* ------------------------------------------------------------------ */
/* DELIVERY SUMMARY                                                    */
/* ------------------------------------------------------------------ */

const DeliverySummary = ({ address, when, isArabic, onEdit }) => (
    <div className="mb-4 flex items-start justify-between gap-3 border border-primary/20 bg-primary/5 p-3 md:p-3.5">
        <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {isArabic ? "التوصيل إلى" : "Delivering to"}
            </p>
            <p className="mt-1 text-sm font-semibold">{address.fullName}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {[
                    address.area,
                    address.block,
                    address.street,
                    address.building && `${isArabic ? "مبنى" : "Building"} ${address.building}`,
                    address.apartmentNo && `${isArabic ? "شقة" : "Apt"} ${address.apartmentNo}`,
                ]
                    .filter(Boolean)
                    .join(", ")}
            </p>
            {when && <p className="mt-1 text-xs text-muted-foreground">{when}</p>}
        </div>
        <Button
            type="button"
            variant="outline-asymmetric"
            size="sm"
            onClick={onEdit}
            className="shrink-0"
        >
            {isArabic ? "تعديل" : "Edit"}
        </Button>
    </div>
);

/* ------------------------------------------------------------------ */
/* ADDRESS FORM                                                        */
/* ------------------------------------------------------------------ */

const AddressForm = ({ address, onChange, isArabic, isGuest, guestEmail, onGuestEmailChange }) => {
    const areas = KUWAIT_LOCATIONS[address.governorate] ?? [];

    return (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3 lg:grid-cols-3">
            {isGuest && (
                <FormField label={isArabic ? "البريد الإلكتروني" : "Email"} required className="md:col-span-2 lg:col-span-3">
                    <Input
                        type="email"
                        className="h-11 w-full"
                        value={guestEmail || ""}
                        onChange={(e) => onGuestEmailChange(e.target.value)}
                        placeholder={isArabic ? "name@example.com" : "name@example.com"}
                        autoComplete="email"
                    />
                </FormField>
            )}

            <FormField label={isArabic ? "الاسم الكامل" : "Full name"} required className="lg:col-span-2">
                <Input
                    className="h-11 w-full"
                    value={address.fullName || ""}
                    onChange={(e) => onChange("fullName", e.target.value)}
                    placeholder={isArabic ? "أدخل اسمك الكامل" : "Enter your full name"}
                    maxLength={FIELD_LIMITS.fullName}
                    autoComplete="name"
                />
            </FormField>

            <FormField label={isArabic ? "رقم الهاتف" : "Phone number"} required>
                <div className="flex h-11 w-full items-stretch overflow-hidden rounded-md border border-input bg-background shadow-sm focus-within:ring-1 focus-within:ring-ring">
                    <span className="flex items-center border-r border-input bg-muted px-3 text-sm font-medium text-muted-foreground">
                        +965
                    </span>
                    <input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        dir="ltr"
                        className="h-full min-w-0 flex-1 border-0 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
                        value={address.phone || ""}
                        onChange={(e) => onChange("phone", extractKuwaitLocalNumber(e.target.value))}
                        placeholder="9123 4567"
                    />
                </div>
            </FormField>

            <FormField label={isArabic ? "المحافظة" : "Governorate"} required>
                <Select
                    value={address.governorate || ""}
                    onValueChange={(value) => {
                        onChange("governorate", value);
                        onChange("area", "");
                    }}
                >
                    <SelectTrigger className="!h-11 w-full">
                        <SelectValue placeholder={isArabic ? "اختر المحافظة" : "Select governorate"} />
                    </SelectTrigger>
                    <SelectContent>
                        {governorates.map((gov) => (
                            <SelectItem key={gov} value={gov}>{gov}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </FormField>

            <FormField label={isArabic ? "المنطقة" : "Area"} required>
                <Select
                    key={address.governorate || "no-governorate"}
                    value={address.area || ""}
                    onValueChange={(value) => onChange("area", value)}
                    disabled={!address.governorate}
                >
                    <SelectTrigger className="!h-11 w-full">
                        <SelectValue
                            placeholder={
                                address.governorate
                                    ? isArabic
                                        ? "اختر المنطقة"
                                        : "Select area"
                                    : isArabic
                                      ? "اختر المحافظة أولاً"
                                      : "Select governorate first"
                            }
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {areas.map((area) => (
                            <SelectItem key={area} value={area}>{area}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </FormField>

            <FormField label={isArabic ? "القطعة" : "Block"}>
                <Input
                    className="h-11 w-full"
                    value={address.block || ""}
                    onChange={(e) => onChange("block", e.target.value)}
                    placeholder={isArabic ? "رقم القطعة" : "Block number"}
                    maxLength={FIELD_LIMITS.block}
                />
            </FormField>

            <FormField label={isArabic ? "الشارع" : "Street"} className="lg:col-span-2">
                <Input
                    className="h-11 w-full"
                    value={address.street || ""}
                    onChange={(e) => onChange("street", e.target.value)}
                    placeholder={isArabic ? "اسم الشارع" : "Street name"}
                    maxLength={FIELD_LIMITS.street}
                />
            </FormField>

            <FormField label={isArabic ? "المبنى" : "Building"}>
                <Input
                    className="h-11 w-full"
                    value={address.building || ""}
                    onChange={(e) => onChange("building", e.target.value)}
                    placeholder={isArabic ? "رقم المبنى" : "Building number"}
                    maxLength={FIELD_LIMITS.building}
                />
            </FormField>

            <FormField label={isArabic ? "رقم الشقة" : "Apartment number"}>
                <Input
                    className="h-11 w-full"
                    value={address.apartmentNo || ""}
                    onChange={(e) => onChange("apartmentNo", e.target.value)}
                    placeholder={isArabic ? "اختياري" : "Optional"}
                    maxLength={FIELD_LIMITS.apartmentNo}
                />
            </FormField>

            <FormField label={isArabic ? "ملاحظات التوصيل" : "Delivery notes"} className="md:col-span-2 lg:col-span-3">
                <Textarea
                    value={address.notes || ""}
                    onChange={(e) => onChange("notes", e.target.value)}
                    placeholder={
                        isArabic
                            ? "أي تعليمات لسائق التوصيل؟"
                            : "Any instructions for the delivery driver?"
                    }
                    className="min-h-16 w-full resize-none md:min-h-20"
                    maxLength={FIELD_LIMITS.notes}
                />
            </FormField>
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* SMALL HELPERS                                                       */
/* ------------------------------------------------------------------ */

const FormField = ({ label, required, className = "", children }) => (
    <div className={`min-w-0 space-y-1 md:space-y-1.5 ${className}`}>
        <label className="text-sm font-medium">
            {label}
            {required && <span className="ml-1 text-destructive">*</span>}
        </label>
        {children}
    </div>
);

const DatePicker = ({ minKey, maxKey, value, onChange, locale }) => {
    const minDate = parseDateKey(minKey);
    const maxDate = parseDateKey(maxKey);

    const [view, setView] = useState(() => {
        const start = parseDateKey(value || minKey);
        return { year: start.getUTCFullYear(), month: start.getUTCMonth() };
    });

    const viewIndex = view.year * 12 + view.month;
    const minIndex = minDate.getUTCFullYear() * 12 + minDate.getUTCMonth();
    const maxIndex = maxDate.getUTCFullYear() * 12 + maxDate.getUTCMonth();

    const canGoPrev = viewIndex > minIndex;
    const canGoNext = viewIndex < maxIndex;

    const shiftMonth = (delta) => {
        setView((prev) => {
            const next = prev.year * 12 + prev.month + delta;
            return { year: Math.floor(next / 12), month: next % 12 };
        });
    };

    const firstOfMonth = new Date(Date.UTC(view.year, view.month, 1));
    const leadingBlanks = firstOfMonth.getUTCDay();
    const daysInMonth = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate();

    const cells = [
        ...Array.from({ length: leadingBlanks }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    const weekdays = Array.from({ length: 7 }, (_, index) =>
        new Date(Date.UTC(2023, 0, 1 + index)).toLocaleDateString(locale, {
            weekday: "narrow",
            timeZone: "UTC",
        }),
    );

    const monthTitle = firstOfMonth.toLocaleDateString(locale, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });

    return (
        <div className="w-full max-w-sm border border-border bg-background p-2.5 md:p-3">
            <div className="mb-2 flex items-center justify-between gap-2 md:mb-3">
                <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    disabled={!canGoPrev}
                    aria-label="Previous month"
                    className="flex size-8 items-center justify-center border border-border transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                >
                    <ChevronLeft className="size-4" />
                </button>
                <p className="text-sm font-semibold">{monthTitle}</p>
                <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    disabled={!canGoNext}
                    aria-label="Next month"
                    className="flex size-8 items-center justify-center border border-border transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                >
                    <ChevronRight className="size-4" />
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1">
                {weekdays.map((weekday, index) => (
                    <span key={index} className="py-1 text-center text-[11px] font-semibold uppercase text-muted-foreground">
                        {weekday}
                    </span>
                ))}

                {cells.map((day, index) => {
                    if (day === null) return <span key={`blank-${index}`} />;

                    const key = `${view.year}-${pad2(view.month + 1)}-${pad2(day)}`;
                    const disabled = key < minKey || key > maxKey;
                    const selected = key === value;

                    return (
                        <button
                            key={key}
                            type="button"
                            disabled={disabled}
                            onClick={() => onChange(key)}
                            aria-pressed={selected}
                            className={`flex aspect-[5/4] items-center justify-center text-sm font-medium transition-colors md:aspect-square ${
                                selected
                                    ? "bg-primary text-primary-foreground"
                                    : disabled
                                      ? "cursor-not-allowed text-muted-foreground/40"
                                      : "hover:bg-primary/10 hover:text-primary"
                            }`}
                        >
                            {day}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

const TimeSlotPicker = ({ slots, value, onChange, isArabic }) => (
    <div className="grid grid-cols-2 gap-2">
        {slots.map((slot) => {
            const selected = slot.value === value;
            return (
                <button
                    key={slot.value}
                    type="button"
                    onClick={() => onChange(slot.value)}
                    aria-pressed={selected}
                    className={`flex items-center justify-center gap-1.5 border px-2 py-2.5 text-center text-xs font-medium transition-colors sm:text-sm md:py-3 ${
                        selected
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border bg-background hover:border-primary/30 hover:bg-muted/40"
                    }`}
                >
                    {selected && <Check className="size-3.5 shrink-0" />}
                    <span dir="ltr">{isArabic ? slot.labelAr : slot.label}</span>
                </button>
            );
        })}
    </div>
);

const PaymentCard = ({ value, selected, onSelect, icon: Icon, title, description }) => (
    <button
        type="button"
        onClick={() => onSelect(value)}
        className={`relative flex w-full items-start gap-2.5 border p-3 text-left rtl:text-right transition-colors md:min-h-24 md:gap-3 md:p-3.5 ${
            selected
                ? "border-primary bg-primary/5"
                : "border-border bg-background hover:border-primary/30 hover:bg-muted/40"
        }`}
    >
        <div
            className={`flex size-8 shrink-0 items-center justify-center rounded-full md:size-9 ${
                selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
        >
            <Icon className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{title}</p>
            <p className="mt-0.5 text-xs leading-snug text-muted-foreground md:leading-relaxed">
                {description}
            </p>
        </div>
        <div
            className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${
                selected ? "border-primary bg-primary text-primary-foreground" : "border-border"
            }`}
        >
            {selected && <Check className="size-3" />}
        </div>
    </button>
);

const OrderItem = ({ imageUrl, name, quantity, price, originalPrice, compact = false }) => {
    const hasDiscount =
        originalPrice !== undefined && Number(originalPrice) > Number(price);

    return (
        <div className="flex items-center gap-2.5 border border-border bg-background p-2.5 md:gap-3 md:p-3">
            {imageUrl && (
                <img
                    src={imageUrl}
                    alt={name}
                    className={`shrink-0 object-cover ${compact ? "size-10 md:size-12" : "size-12 md:size-16"}`}
                />
            )}
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{name}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs md:mt-1">
                    <span className="text-muted-foreground">{quantity} ×</span>
                    <span dir="ltr" className="font-medium">{formatPrice(price)}</span>
                    {hasDiscount && (
                        <span dir="ltr" className="text-muted-foreground line-through">
                            {formatPrice(originalPrice)}
                        </span>
                    )}
                </div>
            </div>
            <p dir="ltr" className="shrink-0 text-sm font-semibold">
                {formatPrice(Number(price || 0) * Number(quantity || 1))}
            </p>
        </div>
    );
};

const SummaryItem = ({ image, name, quantity, unitPrice, originalPrice, lineTotal }) => {
    const hasDiscount =
        originalPrice !== undefined && Number(originalPrice) > Number(unitPrice);

    const discountPercentage = hasDiscount
        ? Math.round(((Number(originalPrice) - Number(unitPrice)) / Number(originalPrice)) * 100)
        : 0;

    return (
        <div className="flex items-center gap-3 bg-secondary/35 p-2.5">
            {image && (
                <div className="size-12 shrink-0 overflow-hidden bg-secondary">
                    <img src={image} alt={name} className="h-full w-full object-cover" />
                </div>
            )}
            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-1 text-sm font-semibold">{name}</p>
                    <span dir="ltr" className="shrink-0 text-sm font-black">
                        {formatPrice(lineTotal)}
                    </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span dir="ltr" className="text-[11px] font-semibold text-muted-foreground">
                        {formatPrice(unitPrice)} × {quantity}
                    </span>
                    {hasDiscount && (
                        <>
                            <span dir="ltr" className="text-[10px] text-muted-foreground line-through">
                                {formatPrice(originalPrice)}
                            </span>
                            <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary">
                                -{discountPercentage}%
                            </span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const CouponPanel = ({
    isArabic,
    couponCode,
    appliedCoupon,
    couponError,
    couponSubtotal,
    couponDiscount,
    totalPrice,
    isApplyingCoupon,
    isProcessingOrder,
    canApply,
    onCodeChange,
    onApply,
    onRemove,
}) => (
    <div className="my-4 rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-sm md:p-5">
        <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <TicketPercent className="size-5" />
                </span>
                <div className="min-w-0">
                    <p className="font-semibold">
                        {isArabic
                            ? appliedCoupon
                                ? "تم تطبيق القسيمة"
                                : "هل لديك رمز خصم؟"
                            : appliedCoupon
                              ? "Coupon applied"
                              : "Have a discount code?"}
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        {isArabic
                            ? "أدخل الرمز هنا لخصم المبلغ من طلبك."
                            : "Enter your code here to save on this order."}
                    </p>
                </div>
            </div>
            {appliedCoupon && (
                <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                    {appliedCoupon.couponCode}
                </span>
            )}
        </div>

        <label
            htmlFor="checkout-coupon"
            className="mt-4 block text-sm font-medium"
        >
            {isArabic ? "رمز الخصم" : "Coupon code"}
        </label>
        <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
            <Input
                id="checkout-coupon"
                dir="ltr"
                value={couponCode}
                maxLength={32}
                autoCapitalize="characters"
                placeholder={isArabic ? "أدخل الرمز" : "e.g. SWEET10"}
                disabled={isApplyingCoupon || isProcessingOrder}
                aria-invalid={Boolean(couponError)}
                aria-describedby={couponError ? "checkout-coupon-error" : undefined}
                onChange={(event) => onCodeChange(event.target.value)}
                className="h-11 min-w-0 flex-1 bg-white text-gray-900 placeholder:text-gray-500"
            />
            <div className="flex gap-2">
                <Button
                    type="button"
                    variant="asymmetric"
                    disabled={
                        isApplyingCoupon ||
                        isProcessingOrder ||
                        !canApply
                    }
                    onClick={onApply}
                    className="h-11 flex-1 sm:flex-none"
                >
                    {isApplyingCoupon ? (
                        <Loader2 className="size-4 animate-spin" />
                    ) : (
                        isArabic ? "تطبيق الرمز" : "Apply code"
                    )}
                </Button>
                {appliedCoupon && (
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isApplyingCoupon || isProcessingOrder}
                        onClick={onRemove}
                        className="h-11"
                    >
                        {isArabic ? "إزالة" : "Remove"}
                    </Button>
                )}
            </div>
        </div>

        {couponError && (
            <p
                id="checkout-coupon-error"
                role="alert"
                className="mt-2 text-sm font-medium text-destructive"
            >
                {couponError}
            </p>
        )}

        {appliedCoupon && (
            <div className="mt-4 space-y-2 border-t border-primary/20 pt-3 text-sm">
                <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">
                        {isArabic ? "المجموع الفرعي" : "Subtotal"}
                    </span>
                    <span dir="ltr">{formatPrice(couponSubtotal)}</span>
                </div>
                <div className="flex justify-between gap-3 font-semibold text-primary">
                    <span>
                        {isArabic ? "خصم القسيمة" : "Coupon discount"}
                    </span>
                    <span dir="ltr">-{formatPrice(couponDiscount)}</span>
                </div>
                <div className="flex justify-between gap-3 border-t border-primary/20 pt-2 font-bold">
                    <span>
                        {isArabic
                            ? "المبلغ النهائي المستحق"
                            : "Final payable amount"}
                    </span>
                    <span dir="ltr" className="text-primary">
                        {formatPrice(totalPrice)}
                    </span>
                </div>
            </div>
        )}
    </div>
);

const SummaryRow = ({ label, value, hint, free = false, isArabic = false }) => (
    <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-muted-foreground">
            {label}
            {hint && <span className="text-[11px] font-medium text-muted-foreground/70">({hint})</span>}
        </span>
        {free ? (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                {isArabic ? "مجاني" : "Free"}
            </span>
        ) : (
            <span dir="ltr" className="font-semibold">{formatPrice(value)}</span>
        )}
    </div>
);

export default Checkout;
