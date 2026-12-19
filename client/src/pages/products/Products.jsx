import { Filter, Loader2, X } from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { useLanguage } from "@/context/LanguageContext";
import useGet from "@/hooks/useGet";
import useGetAll from "@/hooks/useGetAll";
import useAddToCart from "@/hooks/useAddToCart";
import useViewItemList from "@/hooks/useViewItemList";
import { getCakeSizeLabel } from "@/utils/cakeSize";

import ProductFilters from "./ProductFilters";
import { PageTitle } from "@/components/shared/PageTitle";

const initialFilters = {
    price: null,
    size: [],
};

const Products = () => {
    const { slug } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { language } = useLanguage();

    const [filters, setFilters] = useState(initialFilters);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const [sort, setSort] = useState("featured");
    const [page, setPage] = useState(1);

    const isArabic = language === "ar";

    const search =
        searchParams.get("query")?.trim() ||
        searchParams.get("search")?.trim() ||
        "";

    const listingParams = {
        ...(slug && { category: slug }),
        ...(search && { search }),
        ...(filters.price && {
            price: filters.price,
        }),
        ...(filters.size.length > 0 && {
            size: filters.size.join(","),
        }),
        ...(sort !== "featured" && {
            sort,
        }),
    };

    const {
        data: categoryData,
        hasNextPage: categoryHasNextPage,
        isFetchingNextPage: isFetchingCategoryProducts,
        isFetchNextPageError: isCategoryNextPageError,
        isLoadingError: isCategoryLoadingError,
        fetchNextPage: fetchCategoryNextPage,
    } = useGetAll({
        url: "/cakes",
        params: { ...listingParams, limit: 100 },
        queryKey: ["cakes", "category", slug, listingParams],
        enabled: Boolean(slug),
    });

    const searchQuery = useGet({
        url: "/cakes",
        params: { ...listingParams, page, limit: 16 },
        queryKey: ["cakes", "search", search, page, listingParams],
        enabled: Boolean(search && !slug),
    });

    useEffect(() => {
        if (
            slug &&
            categoryHasNextPage &&
            !isFetchingCategoryProducts &&
            !isCategoryNextPageError
        ) {
            fetchCategoryNextPage();
        }
    }, [
        slug,
        categoryHasNextPage,
        isFetchingCategoryProducts,
        isCategoryNextPageError,
        fetchCategoryNextPage,
    ]);

    const categoryPages = categoryData?.pages ?? [];
    const categoryProducts = categoryPages.flatMap(
        (pageData) => pageData?.data ?? [],
    );
    const cakes = slug ? categoryProducts : searchQuery.data?.data ?? [];
    const pagination = slug
        ? categoryPages[0]?.pagination
        : searchQuery.data?.pagination;
    const isLoading = slug ? !categoryData && !isCategoryLoadingError : searchQuery.isLoading;
    const isError = slug
        ? isCategoryLoadingError
        : searchQuery.isError;
    const isFetchingAllCategoryProducts = Boolean(
        slug &&
            categoryHasNextPage &&
            !isCategoryNextPageError,
    );

    // Dynamic category name (works whether `category` is an object or an array)
    const firstCategory = cakes[0]?.category;

    const categoryName =
        (Array.isArray(firstCategory)
            ? firstCategory[0]?.name?.[language]
            : firstCategory?.name?.[language]) ||
        slug?.replace(/-/g, " ") || // fallback: name from slug
        (isArabic ? "فئة المنتجات" : "Category");

    const {
        addToCart,
        isPending: isAddingToCart,
        pendingCakeId,
    } = useAddToCart();

    // Track view_item_list for category or search pages
    useViewItemList({
        items:
            isFetchingAllCategoryProducts && !isCategoryNextPageError
                ? []
                : cakes,
        itemListId: slug || search || "featured",
        itemListName: categoryName,
    });

    const handleAddToCart = (event, cake) => {
        event.preventDefault();
        event.stopPropagation();

        addToCart(cake._id, 1, cake);
    };

    const handleBuyNow = (event, cake) => {
        event.preventDefault();
        event.stopPropagation();

        navigate("/checkout", {
            state: {
                cartItems: [{ cake, quantity: 1 }],
            },
        });
    };

    const handleFilterChange = (nextFilters) => {
        setFilters(nextFilters);
    };

    const clearFilters = () => {
        setFilters(initialFilters);
    };

    // Reset page to 1 when filters, search, or sort change
    useEffect(() => {
        setPage(1);
    }, [filters.price, filters.size, sort, search, slug]);

    const selectedFilters = [];

    if (filters.price) {
        const priceLabels = {
            "0-5": {
                en: "0 – 5 KWD",
                ar: "٠ – ٥ د.ك",
            },
            "5-10": {
                en: "5 – 10 KWD",
                ar: "٥ – ١٠ د.ك",
            },
            "10-15": {
                en: "10 – 15 KWD",
                ar: "١٠ – ١٥ د.ك",
            },
            "15-100": {
                en: "15 – 100 KWD",
                ar: "١٥ – ١٠٠ د.ك",
            },
        };

        const price = priceLabels[filters.price];

        if (price) {
            selectedFilters.push({
                type: "price",
                value: filters.price,
                label: price[language],
            });
        }
    }

    filters.size.forEach((size) => {
        selectedFilters.push({
            type: "size",
            value: size,
            label: getCakeSizeLabel(size, language),
        });
    });

    const removeFilter = (type, value) => {
        if (type === "price") {
            setFilters((current) => ({
                ...current,
                price: null,
            }));

            return;
        }

        if (type === "size") {
            setFilters((current) => ({
                ...current,
                size: current.size.filter((item) => item !== value),
            }));
        }
    };

    return (
        <>
            <PageTitle
                title={
                    slug
                        ? categoryName
                        : search
                          ? isArabic
                              ? "نتائج البحث"
                              : "Search Results"
                          : isArabic
                            ? "مجموعتنا"
                            : "Our Collection"
                }
            />
            <main className="bg-background pb-16 md:pb-0">
                <section className="border-b border-border bg-secondary/20 py-10 md:py-12">
                    <div className="wrapper">
                        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                            {isArabic
                                ? "مخبوزة لاحتفالاتك"
                                : "Baked for your celebrations"}
                        </p>

                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                                    {slug
                                        ? isArabic
                                            ? `اكتشف ${categoryName}`
                                            : `Explore ${categoryName}`
                                        : search
                                          ? isArabic
                                              ? `نتائج البحث عن “${search}”`
                                              : `Search results for “${search}”`
                                          : isArabic
                                            ? "اختر كعكتك المثالية"
                                            : "Find your perfect cake"}
                                </h1>

                                <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground md:text-base">
                                    {isArabic
                                        ? "كعكات محضّرة بعناية لأعياد الميلاد واللقاءات وكل لحظة مميزة."
                                        : "Thoughtfully made cakes for birthdays, gatherings, and every sweet moment."}
                                </p>
                            </div>

                            <Sheet
                                open={mobileFiltersOpen}
                                onOpenChange={setMobileFiltersOpen}
                            >
                                <SheetTrigger
                                    render={
                                        <Button
                                            type="button"
                                            variant="asymmetric"
                                            size="sm"
                                            className="h-10 shrink-0 border-border px-4 md:hidden"
                                        >
                                            <Filter className="size-4" />
                                            {isArabic ? "تصفية" : "Filters"}
                                        </Button>
                                    }
                                />

                                <SheetContent
                                    side={isArabic ? "left" : "right"}
                                    className="w-[min(90vw,380px)] overflow-y-auto p-0"
                                >
                                    <SheetHeader className="border-b border-border px-5 py-5 text-start">
                                        <SheetTitle>
                                            {isArabic
                                                ? "تصفية المنتجات"
                                                : "Filter products"}
                                        </SheetTitle>

                                        <SheetDescription>
                                            {isArabic
                                                ? "حدد السعر والحجم لتضييق النتائج"
                                                : "Choose a price and size to narrow the results"}
                                        </SheetDescription>
                                    </SheetHeader>

                                    <div className="px-5">
                                        <ProductFilters
                                            filters={filters}
                                            onFilterChange={handleFilterChange}
                                        />
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </div>
                </section>

                <section className="py-7 md:py-10">
                    <div className="wrapper">
                        <div className="flex items-start gap-7 xl:gap-9">
                            <aside className="hidden w-60 shrink-0 md:block xl:w-64">
                                <div className="sticky top-24 rounded-none rounded-tl-2xl rounded-tr-2xl border border-border bg-card p-5">
                                    <ProductFilters
                                        filters={filters}
                                        onFilterChange={handleFilterChange}
                                    />
                                </div>
                            </aside>

                            <div className="min-w-0 flex-1">
                                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-sm text-muted-foreground">
                                        <span className="font-semibold text-foreground">
                                            {pagination?.total ?? cakes.length}
                                        </span>{" "}
                                        {isArabic ? "منتج" : "products"}
                                    </p>

                                    <div className="flex items-center gap-2.5">
                                        <span className="text-xs font-medium text-muted-foreground">
                                            {isArabic ? "ترتيب حسب" : "Sort by"}
                                        </span>

                                        <Select
                                            value={sort}
                                            onValueChange={setSort}
                                        >
                                            <SelectTrigger className="h-10 w-40 rounded-none rounded-tl-lg rounded-tr-lg border-border bg-card text-xs">
                                                <SelectValue />
                                            </SelectTrigger>

                                            <SelectContent>
                                                <SelectItem value="featured">
                                                    {isArabic
                                                        ? "مميز"
                                                        : "Featured"}
                                                </SelectItem>

                                                <SelectItem value="price-low">
                                                    {isArabic
                                                        ? "السعر: الأقل"
                                                        : "Price: Low to high"}
                                                </SelectItem>

                                                <SelectItem value="price-high">
                                                    {isArabic
                                                        ? "السعر: الأعلى"
                                                        : "Price: High to low"}
                                                </SelectItem>

                                                <SelectItem value="name">
                                                    {isArabic
                                                        ? "الاسم"
                                                        : "Name"}
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {selectedFilters.length > 0 && (
                                    <div className="mb-6 flex flex-wrap items-center gap-2">
                                        <span className="me-1 text-xs font-semibold text-muted-foreground">
                                            {isArabic
                                                ? "الفلاتر المحددة:"
                                                : "Selected:"}
                                        </span>

                                        {selectedFilters.map((filter) => (
                                            <button
                                                key={`${filter.type}-${filter.value}`}
                                                type="button"
                                                onClick={() =>
                                                    removeFilter(
                                                        filter.type,
                                                        filter.value,
                                                    )
                                                }
                                                className="group inline-flex items-center gap-1.5 rounded-none rounded-tl-lg rounded-tr-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
                                            >
                                                {filter.label}

                                                <X className="size-3 text-muted-foreground transition-colors group-hover:text-primary" />
                                            </button>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={clearFilters}
                                            className="ms-1 text-xs font-semibold text-primary hover:text-primary/70"
                                        >
                                            {isArabic
                                                ? "مسح الكل"
                                                : "Clear all"}
                                        </button>
                                    </div>
                                )}

                                {isLoading && (
                                    <div
                                        role="status"
                                        className="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3 xl:gap-5"
                                    >
                                        <span className="sr-only">
                                            {isArabic
                                                ? "جارٍ تحميل الكعكات"
                                                : "Loading cakes"}
                                        </span>
                                        {Array.from(
                                            { length: 6 },
                                            (_, index) => (
                                                <div
                                                    key={index}
                                                    aria-hidden="true"
                                                    className="overflow-hidden rounded-none rounded-tl-2xl rounded-tr-2xl border border-border bg-card"
                                                >
                                                    <div className="aspect-[1.55/1] animate-pulse bg-secondary" />
                                                    <div className="space-y-3 p-3.5 md:p-4">
                                                        <div className="h-3 w-1/3 animate-pulse rounded-sm bg-muted" />
                                                        <div className="h-4 w-3/4 animate-pulse rounded-sm bg-muted" />
                                                        <div className="h-5 w-1/2 animate-pulse rounded-sm bg-muted" />
                                                        <div
                                                            className={`mt-3 grid gap-2 ${
                                                                slug
                                                                    ? "grid-cols-1"
                                                                    : "grid-cols-2"
                                                            }`}
                                                        >
                                                            {Array.from(
                                                                {
                                                                    length: slug
                                                                        ? 1
                                                                        : 2,
                                                                },
                                                                (
                                                                    _,
                                                                    buttonIndex,
                                                                ) => (
                                                                    <div
                                                                        key={
                                                                            buttonIndex
                                                                        }
                                                                        className="h-9 animate-pulse rounded-none rounded-tl-2xl rounded-tr-2xl bg-muted"
                                                                    />
                                                                ),
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}

                                {!isLoading && isError && (
                                    <div className="rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card px-6 py-16 text-center">
                                        <h2 className="text-lg font-bold text-foreground">
                                            {isArabic
                                                ? "تعذر تحميل الكعكات"
                                                : "Unable to load cakes"}
                                        </h2>

                                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                                            {isArabic
                                                ? "حدث خطأ أثناء تحميل المنتجات. يرجى المحاولة مرة أخرى."
                                                : "Something went wrong while loading the products. Please try again."}
                                        </p>
                                    </div>
                                )}

                                {!isLoading && !isError && cakes.length > 0 && (
                                    <div className="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3 xl:gap-5">
                                        {cakes.map((cake) => {
                                            const price =
                                                cake.discountedPrice ??
                                                cake.price;

                                            const hasDiscount =
                                                cake.discountedPrice != null &&
                                                cake.discountedPrice <
                                                    cake.price;

                                            const image =
                                                cake.images?.[0]?.url || "";

                                            return (
                                                <Link
                                                    to={`/cake/${cake.slug}`}
                                                    key={cake._id}
                                                    className="group flex h-full flex-col overflow-hidden rounded-none rounded-tl-2xl rounded-tr-2xl border border-border bg-card transition-colors duration-200 hover:border-primary/35"
                                                >
                                                    <div className="relative aspect-[1.55/1] overflow-hidden bg-secondary">
                                                        {image ? (
                                                            <img
                                                                src={image}
                                                                alt={
                                                                    cake.name?.[
                                                                        language
                                                                    ] || ""
                                                                }
                                                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                                                                loading="lazy"
                                                            />
                                                        ) : (
                                                            <div className="h-full w-full bg-secondary" />
                                                        )}

                                                        {hasDiscount && (
                                                            <span
                                                                dir="ltr"
                                                                className="absolute top-3 inset-s-3 rounded-none rounded-tl-xl rounded-tr-xl bg-primary px-2.5 py-1.5 text-[10px] font-bold text-primary-foreground"
                                                            >
                                                                -
                                                                {Math.round(
                                                                    ((cake.price -
                                                                        price) /
                                                                        cake.price) *
                                                                        100,
                                                                )}
                                                                %
                                                            </span>
                                                        )}

                                                        {cake.weightSize && (
                                                            <span className="absolute bottom-3 inset-e-3 rounded-none rounded-tl-lg rounded-tr-lg border border-border bg-background/95 px-2.5 py-1.5 text-[10px] font-semibold text-foreground">
                                                                {getCakeSizeLabel(
                                                                    cake.weightSize,
                                                                    language,
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-1 flex-col p-3.5 md:p-4">
                                                        {cake.category
                                                            ?.name && (
                                                            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                                                                {
                                                                    cake
                                                                        .category
                                                                        .name[
                                                                        language
                                                                    ]
                                                                }
                                                            </p>
                                                        )}

                                                        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold tracking-tight text-card-foreground md:text-base">
                                                            {
                                                                cake.name?.[
                                                                    language
                                                                ]
                                                            }
                                                        </h3>

                                                        <div className="mt-auto pt-4">
                                                            <div className="flex min-w-0 items-baseline gap-1.5">
                                                                <span className="text-base font-extrabold tracking-tight text-foreground md:text-lg">
                                                                    {Number(
                                                                        price,
                                                                    ).toFixed(
                                                                        2,
                                                                    )}
                                                                </span>

                                                                {hasDiscount && (
                                                                    <span className="text-[10px] text-muted-foreground line-through md:text-xs">
                                                                        {Number(
                                                                            cake.price,
                                                                        ).toFixed(
                                                                            2,
                                                                        )}
                                                                    </span>
                                                                )}

                                                                <span className="text-[9px] font-semibold text-muted-foreground">
                                                                    KWD
                                                                </span>
                                                            </div>

                                                            <div
                                                                className={`mt-3 grid gap-2 ${
                                                                    slug
                                                                        ? "grid-cols-1"
                                                                        : "grid-cols-2"
                                                                }`}
                                                            >
                                                                <Button
                                                                    type="button"
                                                                    variant="asymmetric"
                                                                    size="lg"
                                                                    aria-label={
                                                                        isArabic
                                                                            ? "أضف للسلة"
                                                                            : "Add to cart"
                                                                    }
                                                                    disabled={
                                                                        isAddingToCart &&
                                                                        pendingCakeId ===
                                                                            cake._id
                                                                    }
                                                                    onClick={(
                                                                        event,
                                                                    ) =>
                                                                        handleAddToCart(
                                                                            event,
                                                                            cake,
                                                                        )
                                                                    }
                                                                    className="w-full min-w-0 px-1 text-[10px] font-semibold sm:px-2 sm:text-xs md:text-sm"
                                                                >
                                                                    {isAddingToCart &&
                                                                    pendingCakeId ===
                                                                        cake._id ? (
                                                                        <Loader2 className="size-4 animate-spin" />
                                                                    ) : (
                                                                        isArabic
                                                                            ? "أضف للسلة"
                                                                            : "Add to cart"
                                                                    )}
                                                                </Button>
                                                                {!slug && (
                                                                    <Button
                                                                        type="button"
                                                                        variant="asymmetric"
                                                                        size="lg"
                                                                        aria-label={
                                                                            isArabic
                                                                                ? "اطلب الآن"
                                                                                : "Buy now"
                                                                        }
                                                                        onClick={(
                                                                            event,
                                                                        ) =>
                                                                            handleBuyNow(
                                                                                event,
                                                                                cake,
                                                                            )
                                                                        }
                                                                        className="w-full min-w-0 shrink px-1 text-[10px] font-semibold sm:px-2 sm:text-xs md:text-sm"
                                                                    >
                                                                        {isArabic
                                                                            ? "اطلب الآن"
                                                                            : "Buy now"}
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}

                                {slug &&
                                    isFetchingCategoryProducts &&
                                    cakes.length > 0 && (
                                        <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                                            <Loader2 className="size-4 animate-spin text-primary" />
                                            {isArabic
                                                ? "جارٍ تحميل بقية المنتجات"
                                                : "Loading remaining products"}
                                        </div>
                                    )}

                                {slug &&
                                    isCategoryNextPageError && (
                                        <p className="py-4 text-center text-sm text-destructive">
                                            {isArabic
                                                ? "تعذر تحميل جميع المنتجات. يرجى المحاولة مرة أخرى."
                                                : "Unable to load all products. Please try again."}
                                        </p>
                                    )}

                                {!slug && pagination && pagination.pages > 1 && (
                                    <div className="mt-10 flex items-center justify-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setPage((prev) =>
                                                    Math.max(prev - 1, 1),
                                                )
                                            }
                                            disabled={page === 1}
                                        >
                                            {isArabic ? "السابق" : "Previous"}
                                        </Button>
                                        <span className="text-sm text-muted-foreground">
                                            {page} / {pagination.pages}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setPage((prev) =>
                                                    Math.min(
                                                        prev + 1,
                                                        pagination.pages,
                                                    ),
                                                )
                                            }
                                            disabled={page >= pagination.pages}
                                        >
                                            {isArabic ? "التالي" : "Next"}
                                        </Button>
                                    </div>
                                )}

                                {!isLoading &&
                                    !isError &&
                                    cakes.length === 0 && (
                                        <div className="rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card px-6 py-16 text-center">
                                            <h2 className="text-lg font-bold text-foreground">
                                                {isArabic
                                                    ? "لم يتم العثور على كعكات"
                                                    : "No cakes found"}
                                            </h2>

                                            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                                                {search
                                                    ? isArabic
                                                        ? `لا توجد نتائج لـ "${search}".`
                                                        : `No results found for “${search}”.`
                                                    : isArabic
                                                      ? "لا توجد كعكات متاحة في هذه الفئة."
                                                      : "There are no cakes available in this category."}
                                            </p>
                                        </div>
                                    )}
                            </div>
                        </div>
                    </div>
                </section>

            </main>
        </>
    );
};

export default Products;
