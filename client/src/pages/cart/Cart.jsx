import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
    ArrowRight,
    Check,
    ChevronRight,
    Loader2,
    Minus,
    Plus,
    ShoppingBag,
    Sparkles,
    TicketPercent,
    Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { PageTitle } from "@/components/shared/PageTitle";
import { useLanguage } from "@/context/LanguageContext";
import useAuth from "@/hooks/useAuth";
import useGet from "@/hooks/useGet";
import usePatch from "@/hooks/usePatch";
import usePost from "@/hooks/usePost";
import useDelete from "@/hooks/useDelete";
import useViewCart from "@/hooks/useViewCart";
import useBeginCheckout from "@/hooks/useBeginCheckout";
import { getCouponErrorMessage } from "@/utils/couponMessages";
import { getCakeSizeLabel } from "@/utils/cakeSize";
import {
    addGuestCartAddOn,
    readGuestCart,
    removeGuestCartAddOn,
    removeGuestCartItem,
    subscribeGuestCart,
    updateGuestCartAddOn,
    updateGuestCartItem,
} from "@/utils/guestCart";

const formatPrice = (price) => `${Number(price || 0).toFixed(3)} KWD`;

const isUnreadableName = (value) =>
    typeof value === "string" &&
    (/\?{2,}|#{2,}|\uFFFD/.test(value));

const getCartName = (name, language, fallback = "") => {
    const localizedName = name?.[language];
    if (localizedName && !isUnreadableName(localizedName)) {
        return localizedName;
    }

    const englishName = name?.en;
    if (englishName && !isUnreadableName(englishName)) {
        return englishName;
    }

    return fallback;
};

const toDisplayCake = (item) => {
    const cake = item?.cake || item?.product || item;
    if (!cake) return null;

    const price = Number(cake.price ?? 0);
    const discountPercentage = Number(cake.discountPercentage ?? 0);
    const discountedPrice = Number(
        cake.discountedPrice ??
            (price - (price * discountPercentage) / 100).toFixed(3),
    );
    const image =
        typeof cake.images?.[0] === "string"
            ? cake.images[0]
            : cake.images?.[0]?.url || cake.image;

    return {
        id: String(cake._id || cake.id || item?.cakeId || item?.id || ""),
        slug: cake.slug || item?.slug,
        name: cake.name,
        image,
        weightSize: cake.weightSize,
        servings: cake.servings ?? "",
        price,
        discountPercentage,
        discountedPrice,
        quantity: Number(item?.quantity || 1),
        stock: cake.stock,
        isActive: cake.isActive,
    };
};

const toDisplayAddOn = (item) => {
    const addOn = item?.addOn || item;
    if (!addOn) return null;

    return {
        id: String(addOn._id || addOn.id || item?.addOnId || item?.id || ""),
        name: addOn.name,
        image: addOn.imageUrl || addOn.image,
        price: Number(addOn.price ?? 0),
        quantity: Number(item?.quantity || 1),
        isActive: addOn.isActive !== false,
    };
};

const Cart = () => {
    const { language } = useLanguage();
    const isArabic = language === "ar";
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    const isCustomer = isAuthenticated && user?.role === "user";
    const isGuest = !isAuthenticated;
    const trackBeginCheckout = useBeginCheckout();

    const [guestCart, setGuestCart] = useState(() => readGuestCart());
    const [couponCode, setCouponCode] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponError, setCouponError] = useState("");

    useEffect(() => {
        if (!isGuest) return undefined;
        setGuestCart(readGuestCart());
        return subscribeGuestCart(setGuestCart);
    }, [isGuest]);

    const {
        data: cartResponse,
        isLoading: isCartLoading,
        isError: isCartError,
        refetch: refetchCart,
    } = useGet({
        url: "/cart",
        queryKey: ["cart"],
        retry: false,
        enabled: isCustomer,
    });

    const { mutate: validateCoupon, isPending: isApplyingCoupon } = usePost({
        url: "/coupons/apply",
    });

    const {
        data: addOnsResponse,
        isLoading: isAddOnsLoading,
        isError: isAddOnsError,
        refetch: refetchAddOns,
    } = useGet({
        url: "/add-ons",
        queryKey: ["add-ons"],
        retry: false,
    });

    const cartData = isCustomer ? cartResponse?.data : null;

    useViewCart({ cartData: isCustomer ? cartData : undefined });

    const availableAddOns = useMemo(() => {
        const apiAddOns = addOnsResponse?.data ?? [];
        return apiAddOns
            .filter((addOn) => addOn.isActive)
            .map((addOn) => ({
                id: String(addOn._id),
                name: addOn.name,
                image: addOn.imageUrl,
                price: Number(addOn.price ?? 0),
            }));
    }, [addOnsResponse]);

    const cartItems = useMemo(() => {
        if (isGuest) {
            return (guestCart.items || [])
                .map((item) => toDisplayCake({
                    ...item,
                    cake: item.product,
                    cakeId: item.cakeId,
                    quantity: item.quantity,
                }))
                .filter(Boolean);
        }

        const apiItems = cartData?.items ?? [];
        return apiItems
            .map((item) => {
                const cake = item.cake;
                if (!cake) return null;

                const price = Number(cake.price ?? 0);
                const discountPercentage = Number(cake.discountPercentage ?? 0);
                const discountedPrice = Number(
                    cake.discountedPrice ??
                        (price - (price * discountPercentage) / 100).toFixed(3),
                );

                const image =
                    typeof cake.images?.[0] === "string"
                        ? cake.images[0]
                        : cake.images?.[0]?.url;

                return {
                    id: String(cake._id),
                    slug: cake.slug,
                    name: cake.name,
                    image,
                    weightSize: cake.weightSize,
                    servings: cake.servings ?? "",
                    price,
                    discountPercentage,
                    discountedPrice,
                    quantity: item.quantity,
                    stock: cake.stock,
                    isActive: cake.isActive,
                };
            })
            .filter(Boolean);
    }, [isGuest, guestCart, cartData]);

    const selectedAddOnItems = useMemo(() => {
        if (isGuest) {
            const map = new Map((guestCart.addOns || []).map((a) => [String(a.addOnId), a]));
            return availableAddOns
                .filter((addOn) => map.has(addOn.id))
                .map((addOn) => ({
                    ...addOn,
                    quantity: Number(map.get(addOn.id)?.quantity || 1),
                }));
        }

        const apiAddOns = cartData?.addOns ?? [];
        const map = new Map(
            apiAddOns
                .filter((item) => item.addOn)
                .map((item) => [String(item.addOn._id), item.quantity]),
        );

        return availableAddOns
            .filter((addOn) => map.has(addOn.id))
            .map((addOn) => ({
                ...addOn,
                quantity: map.get(addOn.id),
            }));
    }, [isGuest, guestCart, availableAddOns, cartData]);

    const [selectedItems, setSelectedItems] = useState(null);

    const selectedItemIds =
        selectedItems === null
            ? cartItems.map((item) => item.id)
            : selectedItems.filter((id) => cartItems.some((item) => item.id === id));

    const selectedCartItems = cartItems.filter((item) => selectedItemIds.includes(item.id));
    const couponItems = selectedCartItems.map((item) => ({
        cakeId: item.id,
        quantity: Number(item.quantity || 1),
    }));
    const couponAddOns = selectedAddOnItems.map((item) => ({
        addOnId: item.id,
        quantity: Number(item.quantity || 1),
    }));
    const couponSignature = JSON.stringify({
        items: selectedCartItems.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price,
            discountedPrice: item.discountedPrice,
        })),
        addOns: selectedAddOnItems.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price,
        })),
    });
    const currentAppliedCoupon =
        appliedCoupon?.signature === couponSignature ? appliedCoupon : null;

    const totalCakeItems = cartItems.reduce((total, item) => total + item.quantity, 0);
    const totalAddOnItems = selectedAddOnItems.reduce((total, item) => total + item.quantity, 0);
    const totalItems = totalCakeItems + totalAddOnItems;
    const selectedCakesCount = selectedCartItems.reduce((total, item) => total + item.quantity, 0);
    const selectedAddOnsCount = selectedAddOnItems.reduce((total, item) => total + item.quantity, 0);
    const selectedItemsCount = selectedCakesCount + selectedAddOnsCount;

    const cakesTotal = selectedCartItems.reduce(
        (total, item) => total + item.discountedPrice * item.quantity,
        0,
    );
    const cakesOriginalTotal = selectedCartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
    );
    const addOnsTotal = selectedAddOnItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
    );

    const subtotal = cakesTotal + addOnsTotal;
    const discount = Math.max(0, cakesOriginalTotal - cakesTotal);
    const deliveryFee = 0;
    const couponSubtotal = Number(currentAppliedCoupon?.subtotal ?? subtotal);
    const couponDiscount = Number(currentAppliedCoupon?.discountAmount ?? 0);
    const total = Math.max(
        0,
        couponSubtotal + deliveryFee - couponDiscount,
    );

    const handleApplyCoupon = () => {
        const code = couponCode.trim();

        if (!code) {
            setCouponError(
                isArabic
                    ? "أدخل رمز القسيمة أولاً."
                    : "Enter a coupon code first.",
            );
            return;
        }

        if (couponItems.length === 0) {
            setCouponError(
                isArabic
                    ? "حدد كعكة واحدة على الأقل لتطبيق القسيمة."
                    : "Select at least one cake to apply a coupon.",
            );
            return;
        }

        setCouponError("");
        validateCoupon(
            {
                code,
                ...(user?.email
                    ? { customerEmail: user.email.trim().toLowerCase() }
                    : {}),
                items: couponItems,
                addOns: couponAddOns,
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

                    setAppliedCoupon({
                        ...coupon,
                        signature: couponSignature,
                    });
                    setCouponCode(coupon.couponCode);
                    setCouponError("");
                },
                onError: (error) => {
                    setCouponError(getCouponErrorMessage(error, isArabic));
                    setAppliedCoupon(null);
                },
            },
        );
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponCode("");
        setCouponError("");
    };

    const toggleItem = (id) => {
        setSelectedItems((current) => {
            const selected = current ?? cartItems.map((item) => item.id);
            return selected.includes(id)
                ? selected.filter((itemId) => itemId !== id)
                : [...selected, id];
        });
    };

    const toggleAllItems = () => {
        setSelectedItems((current) => {
            const selected = current ?? cartItems.map((item) => item.id);
            if (selected.length === cartItems.length) return [];
            return cartItems.map((item) => item.id);
        });
    };

    const proceedToCheckout = () => {
        if (selectedItemIds.length === 0) return;

        trackBeginCheckout({
            cartItems: selectedCartItems,
            selectedAddOnItems,
            totalPrice: total,
        });

        const checkoutState = {
            cakeIds: selectedItemIds,
            items: selectedCartItems.map((item) => ({
                cakeId: item.id,
                quantity: item.quantity,
            })),
            selectedAddOns: selectedAddOnItems.map((item) => ({
                addOnId: item.id,
                quantity: item.quantity,
            })),
            cartItems: selectedCartItems,
            addOnItems: selectedAddOnItems,
            ...(currentAppliedCoupon?.couponCode
                ? { couponCode: currentAppliedCoupon.couponCode }
                : {}),
        };

        navigate("/checkout", { state: checkoutState });
    };

    const onCartUpdated = async () => {
        if (isGuest) {
            setGuestCart(readGuestCart());
            return;
        }
        await refetchCart();
    };

    const loading = (isCustomer && isCartLoading) || isAddOnsLoading;
    const error = (isCustomer && isCartError) || isAddOnsError;

    if (loading) {
        return (
            <main className="bg-background pb-16 md:pb-0">
                <section className="pt-24 md:pt-28">
                    <div className="wrapper">
                        <div className="flex min-h-[400px] items-center justify-center">
                            <ShoppingBag className="size-8 animate-pulse text-primary" />
                        </div>
                    </div>
                </section>
            </main>
        );
    }

    if (error) {
        return (
            <main className="bg-background pb-16 md:pb-0">
                <section className="pt-24 md:pt-28">
                    <div className="wrapper">
                        <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
                            <ShoppingBag className="size-10 text-destructive" />
                            <h2 className="mt-4 text-lg font-black">
                                {isArabic ? "تعذر تحميل السلة" : "Unable to load your cart"}
                            </h2>
                            <Button
                                type="button"
                                variant="asymmetric"
                                className="mt-5"
                                onClick={() => {
                                    if (isCustomer && isCartError) refetchCart();
                                    if (isAddOnsError) refetchAddOns();
                                }}
                            >
                                {isArabic ? "حاول مرة أخرى" : "Try again"}
                            </Button>
                        </div>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <>
            <PageTitle
                title={isArabic ? "سلتك" : "Your cart"}
                description={
                    isArabic
                        ? "راجع عناصر سلة التسوق الخاصة بك قبل إتمام الطلب."
                        : "Review your cart items before placing your order."
                }
            />

            <main className="bg-background pb-16 md:pb-0">
                <section className="pt-16">
                    <div className="wrapper">
                        <div className="flex flex-col gap-4">
                            <div className="flex items-end justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                                        <ShoppingBag className="size-4" />
                                        {isArabic ? "سلة التسوق" : "Shopping cart"}
                                    </div>
                                    <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] md:text-4xl">
                                        {isArabic ? "سلتك" : "Your cart"}
                                    </h1>
                                </div>

                                <span className="pb-1 text-sm font-semibold text-muted-foreground">
                                    {totalItems} {isArabic ? "منتج" : totalItems === 1 ? "item" : "items"}
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="py-8 md:py-10">
                    <div className="wrapper">
                        <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
                            <div className="min-w-0 flex-1">
                                <div className="mb-3 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="select-all"
                                            checked={
                                                cartItems.length > 0 &&
                                                selectedItemIds.length === cartItems.length
                                            }
                                            onCheckedChange={toggleAllItems}
                                        />
                                        <label htmlFor="select-all" className="cursor-pointer text-sm font-semibold">
                                            {isArabic ? "تحديد الكل" : "Select all"}
                                        </label>
                                    </div>

                                    <span className="text-sm font-semibold text-muted-foreground">
                                        {selectedItemsCount} {isArabic ? "محدد" : "selected"}
                                    </span>
                                </div>

                                <div className="rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card p-2 sm:p-3">
                                    <div className="space-y-3 sm:space-y-4">
                                        {cartItems.map((item) => (
                                            <CartItem
                                                key={item.id}
                                                item={item}
                                                language={language}
                                                selected={selectedItemIds.includes(item.id)}
                                                onToggle={() => toggleItem(item.id)}
                                                isGuest={isGuest}
                                                onUpdated={onCartUpdated}
                                            />
                                        ))}
                                    </div>

                                    {cartItems.length === 0 && (
                                        <div className="p-10 text-center">
                                            <ShoppingBag className="mx-auto size-10 text-muted-foreground" />
                                            <h2 className="mt-4 text-lg font-black">
                                                {isArabic ? "سلة التسوق فارغة" : "Your cart is empty"}
                                            </h2>
                                            <p className="mt-2 text-sm text-muted-foreground">
                                                {isArabic ? "أضف كعكة للبدء." : "Add a cake to get started."}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div id="cart-add-ons" className="mt-6 scroll-mt-24 md:mt-10">
                                    <div className="rounded-none rounded-tl-3xl rounded-tr-3xl border border-primary/20 bg-secondary/35 p-3 md:p-6">
                                        {(() => {
                                            const previewAddOns = availableAddOns.slice(0, 4);
                                            const moreAddOns = availableAddOns.slice(4);
                                            const hasMoreAddOns = moreAddOns.length > 0;

                                            const renderAddOnCard = (addOn) => {
                                                const selected = selectedAddOnItems.find((item) => item.id === addOn.id);
                                                return (
                                                    <AddOnCard
                                                        key={addOn.id}
                                                        addOn={addOn}
                                                        language={language}
                                                        selected={Boolean(selected)}
                                                        quantity={selected?.quantity || 0}
                                                        isGuest={isGuest}
                                                        onUpdated={onCartUpdated}
                                                    />
                                                );
                                            };

                                            const renderMobileModalGrid = (items) => (
                                                <div className="grid max-h-[70vh] grid-cols-1 gap-3 overflow-y-auto pr-1">
                                                    {items.map(renderAddOnCard)}
                                                </div>
                                            );

                                            const renderDesktopModalGrid = (items) => (
                                                <div className="grid max-h-[70vh] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                                                    {items.map(renderAddOnCard)}
                                                </div>
                                            );

                                            return (
                                                <>
                                                    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
                                                        <div className="max-w-xl">
                                                            <div className="flex items-center gap-2 text-primary">
                                                                <Sparkles className="size-4" />
                                                                <span className="text-[10px] font-bold uppercase tracking-[0.16em]">
                                                                    {isArabic ? "أكمل احتفالك" : "Complete the celebration"}
                                                                </span>
                                                            </div>
                                                            <h2 className="mt-2 text-xl font-black tracking-tight md:text-2xl">
                                                                {isArabic ? "اجعل كعكتك أكثر تميزًا" : "Make your cake extra special"}
                                                            </h2>
                                                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                                                {isArabic
                                                                    ? "أضف لمسات جميلة إلى طلبك من الإضافات المتاحة."
                                                                    : "Add a special touch to your order with available extras."}
                                                            </p>
                                                        </div>

                                                        <div className="md:hidden">
                                                            <Dialog>
                                                                <DialogTrigger
                                                                    render={
                                                                        <Button
                                                                            variant="asymmetric"
                                                                            size="lg"
                                                                            className="w-full shrink-0 justify-center gap-2 px-5 text-sm font-bold"
                                                                        />
                                                                    }
                                                                >
                                                                    <Sparkles className="size-4" />
                                                                    {isArabic ? "عرض الإضافات" : "See add-ons"}
                                                                    <ChevronRight className="size-4 rtl:rotate-180" />
                                                                </DialogTrigger>
                                                                <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
                                                                    <DialogHeader>
                                                                        <DialogTitle className="flex items-center gap-2">
                                                                            <Sparkles className="size-4 text-primary" />
                                                                            {isArabic ? "الإضافات" : "Add-ons"}
                                                                        </DialogTitle>
                                                                    </DialogHeader>
                                                                    {renderMobileModalGrid(availableAddOns)}
                                                                </DialogContent>
                                                            </Dialog>
                                                        </div>

                                                        {hasMoreAddOns && (
                                                            <div className="hidden shrink-0 md:block">
                                                                <Dialog>
                                                                    <DialogTrigger
                                                                        render={
                                                                            <Button
                                                                                variant="asymmetric"
                                                                                size="lg"
                                                                                className="justify-center gap-2 px-5 text-sm font-bold"
                                                                            />
                                                                        }
                                                                    >
                                                                        <Sparkles className="size-4" />
                                                                        {isArabic
                                                                            ? `عرض الكل (${moreAddOns.length})`
                                                                            : `See all (${moreAddOns.length})`}
                                                                        <ChevronRight className="size-4 rtl:rotate-180" />
                                                                    </DialogTrigger>
                                                                    <DialogContent className="sm:max-w-3xl lg:max-w-4xl">
                                                                        <DialogHeader>
                                                                            <DialogTitle className="flex items-center gap-2">
                                                                                <Sparkles className="size-4 text-primary" />
                                                                                {isArabic ? "المزيد من الإضافات" : "More add-ons"}
                                                                            </DialogTitle>
                                                                        </DialogHeader>
                                                                        <p className="text-sm text-muted-foreground">
                                                                            {isArabic
                                                                                ? "اختر من الإضافات المتبقية لإكمال طلبك."
                                                                                : "Choose from the remaining extras to complete your order."}
                                                                        </p>
                                                                        {renderDesktopModalGrid(moreAddOns)}
                                                                    </DialogContent>
                                                                </Dialog>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {previewAddOns.length > 0 && (
                                                        <div className="mt-5 hidden md:block">
                                                            <div className="grid grid-cols-2 gap-3">
                                                                {previewAddOns.map(renderAddOnCard)}
                                                            </div>
                                                        </div>
                                                    )}
                                                </>
                                            );
                                        })()}
                                    </div>
                                </div>
                            </div>

                            <aside className="w-full shrink-0 xl:sticky xl:top-24 xl:w-[400px]">
                                <div className="overflow-hidden rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card shadow-sm">
                                    <div className="flex items-center justify-between gap-3 border-b border-border bg-secondary/40 px-5 py-4 md:px-6">
                                        <h2 className="text-sm font-black md:text-base">
                                            {isArabic ? "ملخص الطلب" : "Order summary"}
                                        </h2>
                                        {selectedItemsCount > 0 && (
                                            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                                                {selectedItemsCount} {isArabic ? "محدد" : selectedItemsCount === 1 ? "item" : "items"}
                                            </span>
                                        )}
                                    </div>

                                    <div className="p-5 md:p-6">
                                        {selectedItemsCount === 0 ? (
                                            <div className="py-8 text-center">
                                                <ShoppingBag className="mx-auto size-8 text-muted-foreground/40" />
                                                <p className="mt-3 text-sm font-medium text-muted-foreground">
                                                    {isArabic ? "لم يتم تحديد عناصر بعد" : "No items selected yet"}
                                                </p>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="space-y-4">
                                                    {selectedCartItems.length > 0 && (
                                                        <div>
                                                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                                                                {isArabic ? "المنتجات" : "Items"}
                                                            </p>
                                                            <div className="space-y-2.5">
                                                                {selectedCartItems.map((item) => {
                                                                    const lineTotal = item.discountedPrice * item.quantity;
                                                                    const hasDiscount = item.discountPercentage > 0 && item.price > item.discountedPrice;
                                                                    return (
                                                                        <div key={item.id} className="flex items-start justify-between gap-3 text-sm">
                                                                            <div className="min-w-0">
                                                                                <p className="line-clamp-2 font-medium leading-5 text-foreground">
                                                                                    {getCartName(item.name, language, isArabic ? "منتج" : "Item")}
                                                                                </p>
                                                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                                                    <span dir="ltr">{formatPrice(item.discountedPrice)}</span>
                                                                                    {" × "}
                                                                                    <span dir="ltr">{item.quantity}</span>
                                                                                    {hasDiscount && (
                                                                                        <span dir="ltr" className="ml-1 line-through opacity-70 rtl:ml-0 rtl:mr-1">
                                                                                            {formatPrice(item.price)}
                                                                                        </span>
                                                                                    )}
                                                                                </p>
                                                                            </div>
                                                                            <span dir="ltr" className="shrink-0 font-semibold text-foreground">
                                                                                {formatPrice(lineTotal)}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {selectedAddOnItems.length > 0 && (
                                                        <div>
                                                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                                                                {isArabic ? "الإضافات" : "Add-ons"}
                                                            </p>
                                                            <div className="space-y-2.5">
                                                                {selectedAddOnItems.map((item) => {
                                                                    const lineTotal = item.price * item.quantity;
                                                                    return (
                                                                        <div key={item.id} className="flex items-start justify-between gap-3 text-sm">
                                                                            <div className="min-w-0">
                                                                                <p className="line-clamp-2 font-medium leading-5 text-foreground">
                                                                                    {getCartName(item.name, language, isArabic ? "إضافة" : "Add-on")}
                                                                                </p>
                                                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                                                    <span dir="ltr">{formatPrice(item.price)}</span>
                                                                                    {" × "}
                                                                                    <span dir="ltr">{item.quantity}</span>
                                                                                </p>
                                                                            </div>
                                                                            <span dir="ltr" className="shrink-0 font-semibold text-foreground">
                                                                                {formatPrice(lineTotal)}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="my-4 border-t border-border" />

                                                <SummaryRow label={isArabic ? "المجموع الفرعي" : "Subtotal"} value={formatPrice(cakesOriginalTotal + addOnsTotal)} />
                                                {discount > 0 && (
                                                    <SummaryRow label={isArabic ? "الخصم" : "Discount"} value={`-${formatPrice(discount)}`} highlight />
                                                )}
                                                <SummaryRow label={isArabic ? "التوصيل" : "Delivery"} value={deliveryFee === 0 ? (isArabic ? "مجاني" : "Free") : formatPrice(deliveryFee)} highlight={deliveryFee === 0} />
                                                {deliveryFee === 0 && (
                                                    <p className="mt-2 text-xs font-medium text-primary">
                                                        {isArabic ? "لقد حصلت على توصيل مجاني." : "You've unlocked free delivery."}
                                                    </p>
                                                )}
                                            </>
                                        )}

                                        <div className="my-5 rounded-2xl border border-primary/30 bg-primary/5 p-4">
                                            <div className="flex items-start gap-3">
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                    <TicketPercent className="size-4" />
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="font-semibold">
                                                        {currentAppliedCoupon
                                                            ? isArabic
                                                                ? `تم تطبيق ${currentAppliedCoupon.couponCode}`
                                                                : `${currentAppliedCoupon.couponCode} applied`
                                                            : isArabic
                                                              ? "هل لديك رمز خصم؟"
                                                              : "Have a discount code?"}
                                                    </p>
                                                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                                                        {isArabic
                                                            ? "أدخل الرمز قبل متابعة الدفع."
                                                            : "Apply a code before proceeding to checkout."}
                                                    </p>
                                                </div>
                                            </div>

                                            <label
                                                htmlFor="cart-coupon-code"
                                                className="mt-3 block text-sm font-medium"
                                            >
                                                {isArabic
                                                    ? "رمز الخصم"
                                                    : "Coupon code"}
                                            </label>
                                            <div className="mt-1.5 flex gap-2">
                                                <Input
                                                    id="cart-coupon-code"
                                                    dir="ltr"
                                                    value={couponCode}
                                                    maxLength={32}
                                                    autoCapitalize="characters"
                                                    placeholder={
                                                        isArabic
                                                            ? "أدخل الرمز"
                                                            : "Enter code"
                                                    }
                                                    disabled={
                                                        isApplyingCoupon
                                                    }
                                                    aria-invalid={Boolean(
                                                        couponError,
                                                    )}
                                                    aria-describedby={
                                                        couponError
                                                            ? "cart-coupon-error"
                                                            : undefined
                                                    }
                                                    onChange={(event) => {
                                                        setCouponCode(
                                                            event.target.value.toUpperCase(),
                                                        );
                                                        setAppliedCoupon(null);
                                                        setCouponError("");
                                                    }}
                                                    className="h-10 min-w-0 flex-1 bg-white text-gray-900 placeholder:text-gray-500"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="asymmetric"
                                                    disabled={
                                                        isApplyingCoupon ||
                                                        couponItems.length === 0
                                                    }
                                                    onClick={handleApplyCoupon}
                                                    className="h-10 shrink-0 px-3"
                                                >
                                                    {isApplyingCoupon ? (
                                                        <Loader2 className="size-4 animate-spin" />
                                                    ) : (
                                                        isArabic
                                                            ? "تطبيق"
                                                            : "Apply"
                                                    )}
                                                </Button>
                                            </div>

                                            {currentAppliedCoupon && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    disabled={
                                                        isApplyingCoupon
                                                    }
                                                    onClick={handleRemoveCoupon}
                                                    className="mt-1 h-8 px-1 text-xs text-destructive hover:text-destructive"
                                                >
                                                    {isArabic
                                                        ? "إزالة القسيمة"
                                                        : "Remove coupon"}
                                                </Button>
                                            )}

                                            {couponError && (
                                                <p
                                                    id="cart-coupon-error"
                                                    role="alert"
                                                    className="mt-2 text-sm font-medium text-destructive"
                                                >
                                                    {couponError}
                                                </p>
                                            )}
                                            {!currentAppliedCoupon &&
                                                appliedCoupon &&
                                                !couponError && (
                                                    <p className="mt-2 text-xs font-medium text-amber-700">
                                                        {isArabic
                                                            ? "تغيرت عناصر السلة. أعد تطبيق القسيمة."
                                                            : "Your cart changed. Reapply the coupon to update your discount."}
                                                    </p>
                                                )}

                                            {currentAppliedCoupon && (
                                                <div className="mt-2 border-t border-primary/20 pt-2">
                                                    <SummaryRow
                                                        label={
                                                            isArabic
                                                                ? "خصم القسيمة"
                                                                : "Coupon discount"
                                                        }
                                                        value={`-${formatPrice(
                                                            couponDiscount,
                                                        )}`}
                                                        highlight
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        <div className="my-5 border-t border-border" />
                                        <div className="flex items-end justify-between gap-4">
                                            <div>
                                                <p className="text-sm font-bold">{isArabic ? "الإجمالي" : "Total"}</p>
                                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                                    {isArabic ? "شامل التوصيل" : "Including delivery"}
                                                </p>
                                            </div>
                                            <span dir="ltr" className="text-2xl font-black tracking-tight text-primary">
                                                {formatPrice(total)}
                                            </span>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="asymmetric"
                                            size="lg"
                                            disabled={
                                                selectedItemIds.length === 0 ||
                                                isApplyingCoupon
                                            }
                                            className="mt-5 h-12 w-full gap-2 text-sm font-bold"
                                            onClick={proceedToCheckout}
                                        >
                                            {isArabic ? "متابعة الدفع" : "Proceed to checkout"}
                                            <ArrowRight className="size-4 rtl:rotate-180" />
                                        </Button>

                                        {selectedItemIds.length === 0 && (
                                            <p className="mt-3 text-center text-xs text-destructive">
                                                {isArabic ? "حدد عنصرًا واحدًا على الأقل للمتابعة." : "Select at least one item to continue."}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </aside>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
};

const SummaryRow = ({ label, value, highlight = false }) => (
    <div className="mb-2 flex items-center justify-between gap-4 text-sm last:mb-0">
        <span className="text-muted-foreground">{label}</span>
        <span dir="ltr" className={`font-semibold ${highlight ? "text-primary" : "text-foreground"}`}>
            {value}
        </span>
    </div>
);

const CartItem = ({ item, language, selected, onToggle, onUpdated, isGuest }) => {
    const isArabic = language === "ar";
    const { mutate: updateCartItem, isPending: isUpdating } = usePatch({ url: `/cart/items/${item.id}` });
    const { mutate: deleteCartItem, isPending: isRemoving } = useDelete({ url: `/cart/items/${item.id}` });
    const [pendingAction, setPendingAction] = useState(null);
    const pending = isUpdating || isRemoving;
    const maxQuantity = Math.min(50, Number(item.stock ?? 50));
    const lineTotal = item.discountedPrice * item.quantity;
    const savingsPerItem = Math.max(0, item.price - item.discountedPrice);
    const totalSavings = savingsPerItem * item.quantity;
    const hasDiscount = item.discountPercentage > 0 && savingsPerItem > 0;

    const handleQuantityChange = (quantity, action) => {
        if (quantity < 1 || quantity > maxQuantity) return;
        if (isGuest) {
            updateGuestCartItem(item.id, quantity);
            onUpdated();
            return;
        }
        setPendingAction(action);
        updateCartItem(
            { quantity },
            {
                onSuccess: () => onUpdated(),
                onError: (error) => toast.error(error?.response?.data?.message || (isArabic ? "تعذر تحديث الكمية" : "Unable to update cart item")),
                onSettled: () => setPendingAction(null),
            },
        );
    };

    const handleRemove = () => {
        if (pending) return;
        if (isGuest) {
            removeGuestCartItem(item.id);
            onUpdated();
            toast.success(isArabic ? "تمت إزالة العنصر من السلة" : "Item removed from cart");
            return;
        }
        deleteCartItem(undefined, {
            onSuccess: () => {
                toast.success(isArabic ? "تمت إزالة العنصر من السلة" : "Item removed from cart");
                onUpdated();
            },
            onError: (error) => toast.error(error?.response?.data?.message || (isArabic ? "تعذر إزالة العنصر" : "Unable to remove cart item")),
        });
    };

    return (
        <article
            className={`group overflow-hidden rounded-none rounded-tl-3xl rounded-tr-3xl border bg-card transition-all ${
                selected ? "border-border shadow-sm" : "border-border/60 opacity-75"
            }`}
        >
            <div className="flex items-stretch gap-2.5 sm:gap-4 md:gap-5">
                <div className="relative w-24 shrink-0 bg-secondary sm:w-40 md:w-44 lg:w-48">
                    <div className="h-full min-h-[116px] sm:min-h-[148px] md:min-h-[156px]">
                        {item.image ? (
                            <img
                                src={item.image}
                                alt={getCartName(item.name, language)}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                <ShoppingBag className="size-6 sm:size-7" />
                            </div>
                        )}
                    </div>

                    <label className="absolute left-2 top-2 inline-flex cursor-pointer items-center justify-center rounded-full border border-border/80 bg-background/95 p-1 shadow-sm backdrop-blur-sm sm:left-2.5 sm:top-2.5 sm:p-1.5">
                        <Checkbox
                            checked={selected}
                            disabled={pending}
                            onCheckedChange={onToggle}
                            aria-label={isArabic ? "تحديد العنصر" : "Select item"}
                        />
                    </label>

                    {hasDiscount && (
                        <span className="absolute bottom-2 left-2 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground shadow-sm sm:bottom-2.5 sm:left-2.5 sm:px-2">
                            -{item.discountPercentage}%
                        </span>
                    )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col p-2.5 ps-0 sm:p-4 sm:ps-0 md:p-5 md:ps-0">
                    <div className="flex items-start justify-between gap-2 sm:gap-4">
                        <div className="min-w-0 flex-1">
                            {item.weightSize && (
                                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-primary sm:text-[11px]">
                                    {getCakeSizeLabel(item.weightSize, language)}
                                </span>
                            )}

                            <h2 className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-4 text-foreground sm:mt-1.5 sm:text-base sm:leading-5">
                                {getCartName(item.name, language, isArabic ? "منتج" : "Cake")}
                            </h2>

                            <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5 sm:mt-2">
                                <span dir="ltr" className="text-[13px] font-bold text-foreground sm:text-[15px]">
                                    {formatPrice(item.discountedPrice)}
                                </span>
                                {hasDiscount && (
                                    <span dir="ltr" className="text-[11px] text-muted-foreground line-through sm:text-xs">
                                        {formatPrice(item.price)}
                                    </span>
                                )}
                                <span className="hidden text-xs text-muted-foreground sm:inline">
                                    {isArabic ? "للقطعة" : "each"}
                                </span>
                            </div>

                            {item.servings ? (
                                <p className="mt-0.5 hidden text-[11px] text-muted-foreground sm:block sm:text-xs">
                                    {isArabic ? `${item.servings} حصص` : `${item.servings} servings`}
                                </p>
                            ) : null}

                            {totalSavings > 0 && (
                                <p className="mt-1 hidden text-[11px] font-medium text-emerald-600  sm:block sm:text-xs">
                                    {isArabic ? `وفرت ${formatPrice(totalSavings)}` : `You save ${formatPrice(totalSavings)}`}
                                </p>
                            )}
                        </div>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={pending}
                            onClick={handleRemove}
                            className="size-7 shrink-0 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive sm:size-9"
                            aria-label={isArabic ? "إزالة العنصر" : "Remove item"}
                        >
                            {isRemoving ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                        </Button>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 sm:items-end sm:gap-3 sm:pt-5">
                        <div className="inline-flex h-8 shrink-0 items-center overflow-hidden rounded-none rounded-tl-xl rounded-tr-xl border border-border bg-background sm:h-10">
                            <button
                                type="button"
                                disabled={pending || item.quantity <= 1}
                                onClick={() => handleQuantityChange(item.quantity - 1, "dec")}
                                className="flex h-full w-8 items-center justify-center text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40 sm:w-10"
                                aria-label={isArabic ? "تقليل الكمية" : "Decrease quantity"}
                            >
                                {isUpdating && pendingAction === "dec" ? <Loader2 className="size-3.5 animate-spin sm:size-4" /> : <Minus className="size-3.5 sm:size-4" />}
                            </button>
                            <span dir="ltr" className="flex h-full min-w-8 items-center justify-center border-x border-border px-1.5 text-center text-sm font-semibold tabular-nums text-foreground sm:min-w-10 sm:px-2">
                                {item.quantity}
                            </span>
                            <button
                                type="button"
                                disabled={pending || item.quantity >= maxQuantity}
                                onClick={() => handleQuantityChange(item.quantity + 1, "inc")}
                                className="flex h-full w-8 items-center justify-center text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40 sm:w-10"
                                aria-label={isArabic ? "زيادة الكمية" : "Increase quantity"}
                            >
                                {isUpdating && pendingAction === "inc" ? <Loader2 className="size-3.5 animate-spin sm:size-4" /> : <Plus className="size-3.5 sm:size-4" />}
                            </button>
                        </div>

                        <div className="text-right">
                            <p className="hidden text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground sm:block">
                                {isArabic ? "الإجمالي" : "Total"}
                            </p>
                            <p dir="ltr" className="text-sm font-bold leading-tight text-foreground sm:text-lg">
                                {formatPrice(lineTotal)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
};

const AddOnCard = ({ addOn, language, selected, quantity, onUpdated, isGuest, compact = false }) => {
    const isArabic = language === "ar";
    const { mutate: addCartAddOn, isPending: isAdding } = usePost({ url: "/cart/add-ons" });
    const { mutate: updateCartAddOn, isPending: isUpdating } = usePatch({ url: `/cart/add-ons/${addOn.id}` });
    const { mutate: removeCartAddOn, isPending: isRemoving } = useDelete({ url: `/cart/add-ons/${addOn.id}` });
    const [pendingAction, setPendingAction] = useState(null);
    const pending = isAdding || isUpdating || isRemoving;
    const currentQuantity = selected ? Number(quantity || 0) : 0;

    const add = (action = "inc") => {
        if (pending || selected) return;
        if (isGuest) {
            addGuestCartAddOn(addOn.id, 1, addOn);
            onUpdated();
            return;
        }
        setPendingAction(action);
        addCartAddOn(
            { addOnId: addOn.id, quantity: 1 },
            {
                onSuccess: () => onUpdated(),
                onError: (error) => toast.error(error?.response?.data?.message || "Unable to add add-on"),
                onSettled: () => setPendingAction(null),
            },
        );
    };

    const changeQty = (nextQty, action) => {
        if (pending) return;

        if (!selected) {
            if (nextQty >= 1) add(action);
            return;
        }

        if (nextQty < 1) {
            if (isGuest) {
                removeGuestCartAddOn(addOn.id);
                onUpdated();
                return;
            }
            setPendingAction(action);
            removeCartAddOn(undefined, {
                onSuccess: () => onUpdated(),
                onError: (error) => toast.error(error?.response?.data?.message || "Unable to remove add-on"),
                onSettled: () => setPendingAction(null),
            });
            return;
        }

        if (nextQty > 50) return;

        if (isGuest) {
            updateGuestCartAddOn(addOn.id, nextQty);
            onUpdated();
            return;
        }

        setPendingAction(action);
        updateCartAddOn(
            { quantity: nextQty },
            {
                onSuccess: () => onUpdated(),
                onError: (error) => toast.error(error?.response?.data?.message || "Unable to update add-on"),
                onSettled: () => setPendingAction(null),
            },
        );
    };

    const isDecLoading = pendingAction === "dec" && (isUpdating || isRemoving);
    const isIncLoading = pendingAction === "inc" && (isAdding || isUpdating);

    return (
        <div className={`rounded-none rounded-tl-2xl rounded-tr-2xl border p-3 transition-colors ${currentQuantity > 0 ? "border-primary/30 bg-primary/5" : "border-border bg-background"} ${compact ? "" : ""}`}>
            <div className="flex items-center gap-3">
                <div className="size-14 shrink-0 overflow-hidden rounded-none rounded-tl-lg rounded-tr-lg bg-secondary sm:size-16">
                    {addOn.image ? <img src={addOn.image} alt={getCartName(addOn.name, language)} className="h-full w-full object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-bold">{getCartName(addOn.name, language, isArabic ? "إضافة" : "Add-on")}</p>
                    <p dir="ltr" className="mt-0.5 text-xs font-semibold text-primary">{formatPrice(addOn.price)}</p>
                </div>
                <div className="flex h-9 w-[104px] shrink-0 items-center justify-center rounded-none rounded-tl-lg rounded-tr-lg border border-border bg-background">
                    <button
                        type="button"
                        disabled={pending || currentQuantity <= 0}
                        onClick={() => changeQty(currentQuantity - 1, "dec")}
                        className="flex h-full w-8 items-center justify-center text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40"
                    >
                        {isDecLoading ? <Loader2 className="size-3.5 animate-spin" /> : <Minus className="size-3.5" />}
                    </button>
                    <span className="w-8 text-center text-sm font-bold tabular-nums">{currentQuantity}</span>
                    <button
                        type="button"
                        disabled={pending || currentQuantity >= 50}
                        onClick={() => changeQty(currentQuantity + 1, "inc")}
                        className="flex h-full w-8 items-center justify-center text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40"
                    >
                        {isIncLoading ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Cart;
