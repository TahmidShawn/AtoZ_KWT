import { ArrowUpRight, LayoutGrid } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";
import useGet from "@/hooks/useGet";
import { Link } from "react-router";

const Category = () => {
    const { language } = useLanguage();

    const {
        data: categoriesResponse,
        isLoading,
        isError,
    } = useGet({
        url: "/categories",
        queryKey: ["categories", "home"],
        retry: false,
    });

    const categories = categoriesResponse?.data ?? [];

    return (
        <section className="relative overflow-hidden bg-background py-16 sm:py-20">
            <div className="pointer-events-none absolute -top-20 start-1/2 size-72 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
            <div className="wrapper">
                <div className="relative mb-9 text-center md:mb-12">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-none rounded-tl-2xl rounded-tr-2xl border border-border bg-background px-4 py-2 text-xs font-semibold text-primary shadow-sm">
                        <span className="size-2 rounded-full bg-primary" />

                        {language === "ar"
                            ? "لكل لحظة مذاقها"
                            : "Made for every moment"}
                    </div>

                    <h2 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl xl:text-5xl">
                        {language === "ar"
                            ? "اختر كعكتك لكل مناسبة"
                            : "Find a cake for every occasion"}
                    </h2>

                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground md:text-base">
                        {language === "ar"
                            ? "استكشف الفئات واختر كعكة تضيف لمناسبتك مذاقاً مميزاً."
                            : "Explore by category and find a cake that makes your celebration special."}
                    </p>
                </div>

                {isLoading && (
                    <div
                        role="status"
                        className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-5"
                    >
                        <span className="sr-only">
                            {language === "ar"
                                ? "جارٍ تحميل الفئات"
                                : "Loading categories"}
                        </span>
                        {Array.from({ length: 4 }, (_, index) => (
                            <div
                                key={index}
                                aria-hidden="true"
                                className="overflow-hidden rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card"
                            >
                                <div className="aspect-[4/3] animate-pulse bg-secondary" />
                                <div className="flex min-h-[68px] items-center justify-between gap-3 px-4 py-3.5 md:px-5">
                                    <div className="h-4 w-2/3 animate-pulse rounded-sm bg-muted" />
                                    <div className="size-9 shrink-0 animate-pulse rounded-none rounded-tl-xl rounded-tr-xl bg-muted" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {isError && (
                    <div className="rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card px-6 py-12 text-center">
                        <h3 className="text-base font-bold text-foreground">
                            {language === "ar"
                                ? "تعذر تحميل الفئات"
                                : "Unable to load categories"}
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                            {language === "ar"
                                ? "يرجى المحاولة مرة أخرى لاحقاً."
                                : "Please try again later."}
                        </p>
                    </div>
                )}

                {!isLoading &&
                    !isError &&
                    categories.length === 0 && (
                        <div className="rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card px-6 py-12 text-center">
                            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
                                <LayoutGrid className="size-6 text-muted-foreground" />
                            </div>

                            <h3 className="text-base font-bold text-foreground">
                                {language === "ar"
                                    ? "لا توجد فئات بعد"
                                    : "No categories yet"}
                            </h3>

                            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                                {language === "ar"
                                    ? "تحقق مرة أخرى قريباً."
                                    : "Check back soon."}
                            </p>
                        </div>
                    )}

                {!isLoading && !isError && categories.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-5">
                        {categories.map((category) => (
                            <Link
                                to={`/category/${category.slug}`}
                                key={category._id}
                                className="group overflow-hidden rounded-none rounded-tl-3xl rounded-tr-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                                    <img
                                        src={category.imageUrl}
                                        alt={category.name[language]}
                                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                        loading="lazy"
                                    />

                                    <div className="absolute start-3 top-3 rounded-none rounded-tl-xl rounded-tr-xl border border-border bg-background px-3 py-1.5 text-[10px] font-semibold text-foreground shadow-sm">
                                        {category.cakeCount}{" "}
                                        {language === "ar"
                                            ? "كعكة"
                                            : category.cakeCount === 1
                                              ? "cake"
                                              : "cakes"}
                                    </div>
                                </div>

                                <div className="flex min-h-[68px] items-center justify-between gap-3 bg-card px-4 py-3.5 text-card-foreground md:px-5">
                                    <div className="min-w-0">
                                        <h3 className="truncate text-sm font-bold md:text-base">
                                            {category.name[language]}
                                        </h3>
                                    </div>

                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-none rounded-tl-xl rounded-tr-xl border border-border text-primary transition-colors group-hover:border-primary/40 group-hover:bg-muted">
                                        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

            </div>
        </section>
    );
};

export default Category;
