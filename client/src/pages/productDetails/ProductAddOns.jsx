import { useEffect, useMemo, useState } from "react";
import {
    Check,
    ChevronDown,
    Loader2,
    Minus,
    Plus,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import useAuth from "@/hooks/useAuth";
import useGet from "@/hooks/useGet";
import usePost from "@/hooks/usePost";
import usePatch from "@/hooks/usePatch";
import useDelete from "@/hooks/useDelete";
import {
    addGuestCartAddOn,
    readGuestCart,
    removeGuestCartAddOn,
    subscribeGuestCart,
    updateGuestCartAddOn,
} from "@/utils/guestCart";

const formatPrice = (price) => `${Number(price).toFixed(3)} KWD`;

// Number of add-ons shown on mobile before "Show all"
const MOBILE_VISIBLE_COUNT = 4;

const ProductAddOns = () => {
    const { language } = useLanguage();
    const isArabic = language === "ar";
    const { isAuthenticated, user } = useAuth();

    const [showAll, setShowAll] = useState(false);
    const [guestCart, setGuestCart] = useState(() => readGuestCart());

    const isCustomer = isAuthenticated && user?.role === "user";
    const isGuest = !isAuthenticated;

    useEffect(() => {
        if (!isGuest) return undefined;
        setGuestCart(readGuestCart());
        return subscribeGuestCart(setGuestCart);
    }, [isGuest]);

    const {
        data: addOnsResponse,
        isLoading,
        isError,
    } = useGet({
        url: "/add-ons",
        queryKey: ["add-ons"],
        retry: false,
    });

    const { data: cartResponse, refetch: refetchCart } = useGet({
        url: "/cart",
        queryKey: ["cart"],
        enabled: isCustomer,
        retry: false,
    });

    const addOns = useMemo(() => {
        const apiAddOns = addOnsResponse?.data ?? [];

        return apiAddOns
            .filter((addOn) => addOn.isActive)
            .map((addOn) => ({
                id: addOn._id,
                name: addOn.name,
                image: addOn.imageUrl,
                price: Number(addOn.price ?? 0),
            }));
    }, [addOnsResponse]);

    const addOnCartMap = useMemo(() => {
        if (isGuest) {
            return new Map(
                (guestCart.addOns || []).map((item) => [String(item.addOnId), item.quantity]),
            );
        }

        const apiAddOns = cartResponse?.data?.addOns ?? [];

        return new Map(
            apiAddOns
                .filter((item) => item.addOn)
                .map((item) => [String(item.addOn._id), item.quantity]),
        );
    }, [isGuest, guestCart, cartResponse]);

    const handleUpdated = async () => {
        if (isGuest) {
            setGuestCart(readGuestCart());
            return;
        }
        await refetchCart();
    };

    if (isLoading || isError || addOns.length === 0) {
        return null;
    }

    const hiddenCount = Math.max(0, addOns.length - MOBILE_VISIBLE_COUNT);

    return (
        <section className="border-t border-border bg-secondary/20 py-8 md:py-12">
            <div className="wrapper">
                <div className="flex flex-col gap-2">
                    <div>
                        <div className="flex items-center gap-2 text-primary">
                            <span className="h-px w-6 bg-primary" />

                            <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                                {isArabic
                                    ? "أكمل احتفالك"
                                    : "Complete the celebration"}
                            </span>
                        </div>

                        <h2 className="mt-2 text-xl font-bold tracking-tight md:text-2xl">
                            {isArabic
                                ? "اجعل كعكتك أكثر تميزًا"
                                : "Make your cake extra special"}
                        </h2>
                    </div>

                    <p className="max-w-2xl text-xs leading-5 text-muted-foreground md:text-sm md:leading-6">
                        {isArabic
                            ? "أضف شموعًا أو بطاقة تهنئة أو زهورًا جميلة مع كعكتك."
                            : "Add candles, a greeting card, flowers, or another little extra to make your cake special."}
                    </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-7 xl:grid-cols-3">
                    {addOns.map((addOn, index) => (
                        <FeaturedAddOn
                            key={addOn.id}
                            addOn={addOn}
                            language={language}
                            selected={addOnCartMap.has(addOn.id)}
                            quantity={addOnCartMap.get(addOn.id) ?? 0}
                            onUpdated={handleUpdated}
                            isGuest={isGuest}
                            isCustomer={isCustomer}
                            className={
                                !showAll && index >= MOBILE_VISIBLE_COUNT
                                    ? "hidden sm:block"
                                    : ""
                            }
                        />
                    ))}
                </div>

                {hiddenCount > 0 && (
                    <Button
                        type="button"
                        variant="outline-asymmetric"
                        size="lg"
                        onClick={() => setShowAll((current) => !current)}
                        className="mt-3 w-full gap-2 text-xs font-bold sm:hidden"
                    >
                        {showAll
                            ? isArabic
                                ? "عرض أقل"
                                : "Show less"
                            : isArabic
                              ? `عرض الكل (+${hiddenCount})`
                              : `Show all (+${hiddenCount})`}

                        <ChevronDown
                            className={`size-4 transition-transform ${
                                showAll ? "rotate-180" : ""
                            }`}
                        />
                    </Button>
                )}
            </div>
        </section>
    );
};

const SelectionIndicator = ({ selected }) => {
    return (
        <div
            aria-hidden="true"
            className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-all sm:size-7 ${
                selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted-foreground/35 bg-background"
            }`}
        >
            {selected && <Check className="size-3 sm:size-3.5" />}
        </div>
    );
};

const QuantityControl = ({
    quantity,
    maximumQuantity = 50,
    onIncrease,
    onDecrease,
    disabled = false,
    compact = false,
    allowZero = false,
    loadingAction = null,
}) => {
    const minimumQuantity = allowZero ? 0 : 1;
    const iconSize = "size-3";

    return (
        <div
            className={`flex w-fit shrink-0 items-center rounded-none rounded-tl-lg rounded-tr-lg border border-border bg-background ${
                compact ? "h-8" : "h-9"
            } ${disabled ? "opacity-50" : ""}`}
        >
            <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={
                    disabled ||
                    quantity <= minimumQuantity ||
                    maximumQuantity < 1
                }
                onClick={onDecrease}
                className={`${compact ? "size-7" : "size-8"} rounded-none`}
            >
                {loadingAction === "dec" ? <Loader2 className={`${iconSize} animate-spin`} /> : <Minus className={iconSize} />}
            </Button>

            <span
                dir="ltr"
                className={`text-center font-bold ${
                    compact ? "w-6 text-xs" : "w-8 text-sm"
                }`}
            >
                {quantity}
            </span>

            <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={disabled || quantity >= maximumQuantity}
                onClick={onIncrease}
                className={`${compact ? "size-7" : "size-8"} rounded-none`}
            >
                {loadingAction === "inc" ? <Loader2 className={`${iconSize} animate-spin`} /> : <Plus className={iconSize} />}
            </Button>
        </div>
    );
};

const FeaturedAddOn = ({
    addOn,
    language,
    selected,
    quantity,
    onUpdated,
    isGuest,
    isCustomer,
    className = "",
}) => {
    const isArabic = language === "ar";
    const [pendingAction, setPendingAction] = useState(null);

    const { mutate: addCartAddOn, isPending: isAdding } = usePost({
        url: "/cart/add-ons",
    });

    const { mutate: updateCartAddOn, isPending: isUpdating } = usePatch({
        url: `/cart/add-ons/${addOn.id}`,
    });

    const { mutate: removeCartAddOn, isPending: isRemoving } = useDelete({
        url: `/cart/add-ons/${addOn.id}`,
    });

    const isPending = isAdding || isUpdating || isRemoving;

    const handleAdd = () => {
        if (isPending || selected) {
            return;
        }

        if (!isGuest && !isCustomer) {
            toast.error(
                isArabic
                    ? "التسوق متاح لحسابات العملاء فقط"
                    : "Shopping is available for customer accounts only",
            );
            return;
        }

        if (isGuest) {
            addGuestCartAddOn(addOn.id, 1, addOn);
            toast.success(isArabic ? "تمت إضافة الإضافة إلى السلة" : "Add-on added to cart");
            onUpdated();
            return;
        }

        setPendingAction("inc");
        addCartAddOn(
            {
                addOnId: addOn.id,
                quantity: 1,
            },
            {
                onSuccess: async () => {
                    toast.success(
                        isArabic
                            ? "تمت إضافة الإضافة إلى السلة"
                            : "Add-on added to cart",
                    );

                    await onUpdated();
                },
                onError: (error) => {
                    toast.error(
                        error?.response?.data?.message ||
                            (isArabic
                                ? "تعذر إضافة الإضافة"
                                : "Unable to add add-on"),
                    );
                },
                onSettled: () => setPendingAction(null),
            },
        );
    };

    const handleIncrease = () => {
        if (isPending) {
            return;
        }

        if (!selected) {
            handleAdd();
            return;
        }

        if (quantity >= 50) {
            return;
        }

        if (isGuest) {
            updateGuestCartAddOn(addOn.id, quantity + 1);
            onUpdated();
            return;
        }

        setPendingAction("inc");
        updateCartAddOn(
            {
                quantity: quantity + 1,
            },
            {
                onSuccess: async () => {
                    await onUpdated();
                },
                onError: (error) => {
                    toast.error(
                        error?.response?.data?.message ||
                            (isArabic
                                ? "تعذر تحديث كمية الإضافة"
                                : "Unable to update add-on quantity"),
                    );
                },
                onSettled: () => setPendingAction(null),
            },
        );
    };

    const handleDecrease = () => {
        if (isPending || !selected) {
            return;
        }

        if (quantity > 1) {
            if (isGuest) {
                updateGuestCartAddOn(addOn.id, quantity - 1);
                onUpdated();
                return;
            }

            setPendingAction("dec");
            updateCartAddOn(
                {
                    quantity: quantity - 1,
                },
                {
                    onSuccess: async () => {
                        await onUpdated();
                    },
                    onError: (error) => {
                        toast.error(
                            error?.response?.data?.message ||
                                (isArabic
                                    ? "تعذر تحديث كمية الإضافة"
                                    : "Unable to update add-on quantity"),
                        );
                    },
                    onSettled: () => setPendingAction(null),
                },
            );

            return;
        }

        if (isGuest) {
            removeGuestCartAddOn(addOn.id);
            toast.success(isArabic ? "تمت إزالة الإضافة" : "Add-on removed");
            onUpdated();
            return;
        }

        setPendingAction("dec");
        removeCartAddOn(undefined, {
            onSuccess: async () => {
                toast.success(
                    isArabic ? "تمت إزالة الإضافة" : "Add-on removed",
                );

                await onUpdated();
            },
            onError: (error) => {
                toast.error(
                    error?.response?.data?.message ||
                        (isArabic
                            ? "تعذر إزالة الإضافة"
                            : "Unable to remove add-on"),
                );
            },
            onSettled: () => setPendingAction(null),
        });
    };

    return (
        <div
            className={`flex min-h-28 min-w-0 items-center gap-4 overflow-hidden rounded-none rounded-tl-xl rounded-tr-xl border p-4 transition-colors sm:gap-5 sm:p-5 ${
                selected
                    ? "border-primary/50 bg-primary/[0.04]"
                    : "border-border bg-background hover:border-primary/35"
            } ${className}`}
        >
            <div className="relative size-20 shrink-0 overflow-hidden rounded-none rounded-tl-lg rounded-tr-lg bg-secondary sm:size-24">
                <img
                    src={addOn.image}
                    alt={addOn.name[language]}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />

                <div className="absolute top-1.5 inset-s-1.5">
                    <SelectionIndicator selected={selected} />
                </div>
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug sm:text-base">
                        {addOn.name[language]}
                    </h3>

                    <p
                        dir="ltr"
                        className="mt-1 text-xs font-semibold text-primary sm:text-sm"
                    >
                        +{formatPrice(addOn.price)}
                    </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-[10px] font-medium text-muted-foreground">
                        {isArabic ? "الكمية" : "Quantity"}
                    </span>
                    <QuantityControl
                        quantity={selected ? quantity : 0}
                        onIncrease={handleIncrease}
                        onDecrease={handleDecrease}
                        maximumQuantity={50}
                        allowZero
                        compact
                        disabled={isPending}
                        loadingAction={isPending ? pendingAction : null}
                    />
                </div>
            </div>
        </div>
    );
};

export default ProductAddOns;