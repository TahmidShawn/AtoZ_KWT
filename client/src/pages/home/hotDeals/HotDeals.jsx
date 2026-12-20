import { Loader2 } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import useGet from "@/hooks/useGet";
import useAddToCart from "@/hooks/useAddToCart";
import { getCakeSizeLabel } from "@/utils/cakeSize";

const arabicCakeNameFallbacks = {
    "Signature Chocolate Truffle Cake": "كعكة ترافل الشوكولاتة المميزة",
    "Red Velvet Celebration Cake": "كعكة المخمل الأحمر للاحتفالات",
    "Pistachio Rose Delight Cake": "كعكة الفستق والورد الفاخرة",
};

const getCakeDisplayName = (cake, language) => {
    const names = cake?.name;
    const localizedName =
        typeof names === "string" ? names : names?.[language];

    if (
        typeof localizedName === "string" &&
        localizedName.trim() &&
        !/^[?\uFFFD\s]+$/.test(localizedName.trim())
    ) {
        return { text: localizedName.trim(), isFallback: false };
    }

    const englishName = typeof names === "string" ? names : names?.en;
    const fallbackName =
        typeof englishName === "string" ? englishName.trim() : "";
    const arabicFallback = arabicCakeNameFallbacks[fallbackName];
    const hasArabicFallback = language === "ar" && Boolean(arabicFallback);

    return {
        text:
            hasArabicFallback
                ? arabicFallback
                : fallbackName && !/^[?\uFFFD\s]+$/.test(fallbackName)
                  ? fallbackName
                  : "",
        isFallback: Boolean(fallbackName) && !hasArabicFallback,
    };
};

const HotDeals = ({ eyebrow, title, subtitle, limit = 8 } = {}) => {
    const { language } = useLanguage();
    const isArabic = language === "ar";

    const {
        data: cakesResponse,
        isLoading,
        isError,
    } = useGet({
        url: "/cakes",
        params: { sort: "discount", limit },
        queryKey: ["cakes", "hot-deals"],
    });

    const cakes = cakesResponse?.data || [];

    const {
        addToCart,
        isPending: isAddingToCart,
        pendingCakeId,
    } = useAddToCart();

    const handleAddToCart = (event, cake) => {
        event.preventDefault();
        event.stopPropagation();

        addToCart(cake._id, 1, cake);
    };

    return (
        <section className="relative overflow-hidden bg-background py-16 sm:py-20">
            <div className="pointer-events-none absolute -top-20 start-1/2 size-72 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
            <div className="wrapper">
                <div className="relative mb-9 text-center md:mb-12">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-none rounded-tl-2xl rounded-tr-2xl border border-border bg-background px-4 py-2 text-xs font-semibold text-primary shadow-sm">
                        <span className="size-2 rounded-full bg-primary" />
                        {eyebrow ??
                            (isArabic ? "توفير بطعم حلو" : "Sweet savings")}
                    </div>

                    <h2 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl xl:text-5xl">
                        {title ??
                            (isArabic
                                ? "كعكاتك المفضلة بأسعار أحلى"
                                : "Your favorites at sweeter prices")}
                    </h2>

                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground md:text-base">
                        {subtitle ??
                            (isArabic
                                ? "اكتشف كعكات شهية بعروض مميزة لمناسبتك القادمة."
                                : "Discover delicious cakes on special offer for your next celebration.")}
                    </p>
                </div>

                {isLoading && (
                    <div
                        role="status"
                        className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-5"
                    >
                        <span className="sr-only">
                            {isArabic
                                ? "جارٍ تحميل العروض"
                                : "Loading hot deals"}
                        </span>
                        {Array.from({ length: 4 }, (_, index) => (
                            <div
                                key={index}
                                aria-hidden="true"
                                className="overflow-hidden rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card"
                            >
                                <div className="aspect-[4/3] animate-pulse bg-secondary" />
                                <div className="space-y-3 p-3.5 md:p-4">
                                    <div className="h-3 w-1/3 animate-pulse rounded-sm bg-muted" />
                                    <div className="h-4 w-3/4 animate-pulse rounded-sm bg-muted" />
                                    <div className="h-5 w-1/2 animate-pulse rounded-sm bg-muted" />
                                    <div className="h-9 w-full animate-pulse rounded-none rounded-tl-2xl rounded-tr-2xl bg-muted" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {isError && (
                    <div className="rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card px-6 py-16 text-center">
                        <h2 className="text-lg font-bold text-foreground">
                            {isArabic
                                ? "حدث خطأ أثناء تحميل العروض. يرجى المحاولة مرة أخرى."
                                : "Something went wrong while loading the deals. Please try again."}
                        </h2>
                    </div>
                )}

                {!isLoading && !isError && cakes.length === 0 && (
                    <div className="rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card px-6 py-16 text-center">
                        <h2 className="text-lg font-bold text-foreground">
                            {isArabic ? "لا توجد عروض" : "No deals available"}
                        </h2>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                            {isArabic
                                ? "لا توجد عروض متاحة حالياً. تحقق مرة أخرى قريباً."
                                : "There are no deals available right now. Check back soon."}
                        </p>
                    </div>
                )}

                {!isLoading && !isError && cakes.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-5">
                        {cakes.map((cake) => {
                            const {
                                text: cakeName,
                                isFallback: isEnglishNameFallback,
                            } = getCakeDisplayName(cake, language);
                            const price = cake.discountedPrice ?? cake.price;

                            const hasDiscount =
                                cake.discountedPrice != null &&
                                cake.discountedPrice < cake.price;

                            const image = cake.images?.[0]?.url || "";

                            return (
                                <Link
                                    to={`/cake/${cake.slug}`}
                                    key={cake._id}
                                    className="group flex flex-col overflow-hidden rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                                >
                                    <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                                        {image ? (
                                            <img
                                                src={image}
                                                alt={cakeName}
                                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-125"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="h-full w-full bg-secondary" />
                                        )}

                                        {hasDiscount && (
                                            <span
                                                dir="ltr"
                                                className="absolute top-3 inset-s-3 rounded-none rounded-tl-xl rounded-tr-xl border border-border bg-background px-2.5 py-1.5 text-[10px] font-bold text-primary"
                                            >
                                                -
                                                {Math.round(
                                                    ((cake.price - price) /
                                                        cake.price) *
                                                        100,
                                                )}
                                                %
                                            </span>
                                        )}

                                        {cake.weightSize && (
                                            <span className="absolute bottom-3 inset-e-3 rounded-none rounded-tl-xl rounded-tr-xl border border-border bg-background px-2.5 py-1.5 text-[10px] font-semibold text-foreground shadow-sm">
                                                {getCakeSizeLabel(
                                                    cake.weightSize,
                                                    language,
                                                )}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-1 flex-col p-3.5 md:p-4">
                                        {cake.category?.name && (
                                            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-foreground">
                                                {cake.category.name[language]}
                                            </p>
                                        )}

                                        <h3 className="truncate text-[13px] font-bold tracking-tight text-primary md:text-[15px]">
                                            <span
                                                dir={
                                                    isArabic &&
                                                    isEnglishNameFallback
                                                        ? "ltr"
                                                        : undefined
                                                }
                                            >
                                                {cakeName}
                                            </span>
                                        </h3>

                                        <div className="mt-auto pt-3">
                                            <div className="flex min-w-0 items-baseline gap-1.5">
                                                <span className="text-base font-extrabold tracking-tight text-foreground md:text-lg">
                                                    {Number(price).toFixed(2)}
                                                </span>

                                                {hasDiscount && (
                                                    <span className="text-[10px] text-muted-foreground line-through md:text-xs">
                                                        {Number(
                                                            cake.price,
                                                        ).toFixed(2)}
                                                    </span>
                                                )}

                                                <span className="text-[9px] font-semibold text-muted-foreground">
                                                    KWD
                                                </span>
                                            </div>

                                            <div className="mt-3">
                                                <Button
                                                    type="button"
                                                    variant="asymmetric"
                                                    size="lg"
                                                    aria-label={isArabic ? "أضف للسلة" : "Add to cart"}
                                                    disabled={
                                                        isAddingToCart &&
                                                        pendingCakeId === cake._id
                                                    }
                                                    onClick={(event) =>
                                                        handleAddToCart(event, cake)
                                                    }
                                                    className="w-full min-w-0 px-1 text-[10px] font-semibold sm:px-2 sm:text-xs md:text-sm"
                                                >
                                                    {isAddingToCart &&
                                                    pendingCakeId === cake._id ? (
                                                        <Loader2 className="size-4 animate-spin" />
                                                    ) : (
                                                        isArabic ? "أضف للسلة" : "Add to cart"
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default HotDeals;
