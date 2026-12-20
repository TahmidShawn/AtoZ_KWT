import { useRef, useState } from "react";
import {
    Loader2,
    MessageSquare,
    Minus,
    Plus,
    ShoppingBag,
    ShoppingCart,
    Star,
    Tag,
} from "lucide-react";
import { Link, useParams, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import useGet from "@/hooks/useGet";
import useAddToCart from "@/hooks/useAddToCart";
import useViewItem from "@/hooks/useViewItem";
import useAuth from "@/hooks/useAuth";
import { useGetMyCakeReview } from "@/hooks/useReviews";

import ProductGallery from "./ProductGallery";
import ProductAddOns from "./ProductAddOns";
import ProductReviews from "./ProductReviews";
import ReviewFormModal from "./ReviewFormModal";
import { PageTitle } from "@/components/shared/PageTitle";
import { normalizeFlavors } from "@/utils/flavor";
import { getCakeSizeLabel } from "@/utils/cakeSize";

const flavorLabels = {
    chocolate: {
        en: "Chocolate",
        ar: "شوكولاتة",
    },
    vanilla: {
        en: "Vanilla",
        ar: "فانيليا",
    },
    "red-velvet": {
        en: "Red Velvet",
        ar: "ريد فلفت",
    },
    strawberry: {
        en: "Strawberry",
        ar: "فراولة",
    },
    carrot: {
        en: "Carrot",
        ar: "جزر",
    },
    butterscotch: {
        en: "Butterscotch",
        ar: "باترسكوتش",
    },
    "black-forest": {
        en: "Black Forest",
        ar: "بلاك فورست",
    },
    lemon: {
        en: "Lemon",
        ar: "ليمون",
    },
    mango: {
        en: "Mango",
        ar: "مانجو",
    },
    pistachio: {
        en: "Pistachio",
        ar: "فستق",
    },
};

const ProductDetails = () => {
    const { language } = useLanguage();
    const { slug } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("reviews");
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const reviewsSectionRef = useRef(null);

    const {
        data: cakeResponse,
        isLoading,
        isError,
    } = useGet({
        url: `/cakes/${slug}`,
        queryKey: ["cake", slug],
        enabled: Boolean(slug),
    });

    const { addToCart, isPending: isAddingToCart } = useAddToCart();

    const {
        data: myReviewResponse,
        isLoading: isMyReviewLoading,
    } = useGetMyCakeReview({
        slug,
        enabled: Boolean(slug) && isAuthenticated,
    });

    const myReview = myReviewResponse?.data || null;

    // The button stays locked until we know the user has not reviewed yet.
    const hasReviewed = Boolean(myReview);
    const isReviewStateLoading = isAuthLoading || isMyReviewLoading;
    const canReview = !hasReviewed && !isReviewStateLoading;

    const product = cakeResponse?.data;
    useViewItem({ product });
    const isArabic = language === "ar";

    if (isLoading) {
        return (
            <main className="bg-background pb-16 md:pb-0">
                <section className="pt-24 md:pt-28">
                    <div className="wrapper flex min-h-[50vh] items-center justify-center">
                        <p className="text-sm text-muted-foreground">
                            {isArabic
                                ? "جاري تحميل الكعكة..."
                                : "Loading cake..."}
                        </p>
                    </div>
                </section>
            </main>
        );
    }

    if (isError || !product) {
        return (
            <main className="bg-background pb-16 md:pb-0">
                <section className="pt-24 md:pt-28">
                    <div className="wrapper flex min-h-[50vh] items-center justify-center">
                        <p className="text-sm text-destructive">
                            {isArabic
                                ? "لم يتم العثور على الكعكة."
                                : "Cake not found."}
                        </p>
                    </div>
                </section>
            </main>
        );
    }

    const flavor =
        normalizeFlavors(product.flavor)
            .map((f) => flavorLabels[f]?.[language] ?? f)
            .join(", ") || "-";

    const size = getCakeSizeLabel(product.weightSize, language);

    const originalPrice = Number(product.price);

    const discountedPrice =
        product.discountPercentage > 0
            ? originalPrice - (originalPrice * product.discountPercentage) / 100
            : originalPrice;

    const increaseQuantity = () => {
        setQuantity((current) => Math.min(current + 1, product.stock));
    };

    const decreaseQuantity = () => {
        setQuantity((current) => Math.max(current - 1, 1));
    };

    const handleViewReviews = () => {
        setActiveTab("reviews");
        reviewsSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    const handleAddToCart = () => {
        if (isOutOfStock || isAddingToCart) {
            return;
        }

       addToCart(product._id, quantity, product);
    };

    const handleBuyNow = () => {
        if (isOutOfStock) {
            return;
        }

        navigate("/checkout", {
            state: {
                cartItems: [{ cake: product, quantity }],
            },
        });
    };

    const handleWriteReview = () => {
        if (hasReviewed) {
            toast.error(
                isArabic
                    ? "لقد قيّمت هذه الكعكة بالفعل. يمكنك كتابة مراجعة واحدة فقط لكل كعكة."
                    : "You have already reviewed this cake. You can leave only one review per cake.",
            );

            return;
        }

        if (!isAuthenticated) {
            toast.error(
                isArabic
                    ? "يرجى تسجيل الدخول لكتابة مراجعة"
                    : "Please log in to write a review",
            );

            navigate("/auth/login", {
                replace: true,
                state: { from: location },
            });

            return;
        }

        setIsReviewModalOpen(true);
    };

    const isOutOfStock = product.stock <= 0;

    return (
        <>
            <PageTitle
                title={
                    product?.name?.[isArabic ? "ar" : "en"] ||
                    (isArabic ? "تفاصيل المنتج" : "Product Details")
                }
                description={
                    isArabic
                        ? "استكشف كعكة لذيذة من AtoZ KWT وأدرك خيارات التخصيص المتاحة."
                        : "Explore a delicious cake from AtoZ KWT and discover customization options."
                }
            />
            <main className="bg-background pb-16 md:pb-0">
            
            <section className="pt-4">
                <div className="wrapper">
                    <div
                        dir={isArabic ? "rtl" : "ltr"}
                        className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground"
                    >
                        <Link to="/" className="shrink-0 hover:text-foreground">
                            {isArabic ? "الرئيسية" : "Home"}
                        </Link>

                        <span dir="ltr">&gt;</span>

                        <span className="shrink-0">
                            {isArabic ? "الكعكات" : "Cakes"}
                        </span>

                        <span dir="ltr">&gt;</span>

                        {product.category?.slug ? (
                            <Link
                                to={`/category/${product.category.slug}`}
                                className="shrink-0 underline-offset-4 transition-colors hover:text-primary hover:underline"
                                title={product.category?.name?.[language]}
                            >
                                {product.category?.name?.[language]}
                            </Link>
                        ) : (
                            <span className="shrink-0 text-muted-foreground">
                                {product.category?.name?.[language]}
                            </span>
                        )}

                        <span dir="ltr">&gt;</span>

                        <span className="truncate font-medium text-foreground">
                            {product.name[language]}
                        </span>
                    </div>
                </div>
            </section>

            
            <section className="py-6 md:py-8 lg:py-10">
                <div className="wrapper">
                    <div className="flex flex-col gap-7 md:gap-9 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch lg:gap-12">
                        <div className="mx-auto w-[94%] max-w-[34rem] md:w-2/3 lg:mx-0 lg:h-full lg:max-h-[24rem] lg:w-full">
                            <ProductGallery product={product} />
                        </div>

                        <div className="min-w-0 lg:pt-1">
                            
                            <span className="text-xs font-semibold tracking-wide text-muted-foreground lg:hidden">
                                {product.category.name[language]}
                            </span>

                            
                            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-3xl">
                                {product.name[language]}
                            </h1>

                            
                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    onClick={handleViewReviews}
                                    aria-label={
                                        isArabic
                                            ? `عرض المراجعات (${product.numReviews})`
                                            : `View reviews (${product.numReviews})`
                                    }
                                    className="flex items-center gap-1.5 rounded-sm text-start transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                >
                                    <Star className="size-4 fill-primary text-primary" />

                                    <span className="text-sm font-bold lg:text-[13px]">
                                        {Number(product.avgRating).toFixed(1)}
                                    </span>

                                    <span className="text-sm text-muted-foreground lg:text-[13px]">
                                        ({product.numReviews}{" "}
                                        {isArabic ? "مراجعة" : "reviews"})
                                    </span>
                                </button>

                                <Button
                                    type="button"
                                    variant="outline-asymmetric"
                                    size="sm"
                                    onClick={handleViewReviews}
                                    className="h-7 gap-1.5 border-primary/50 bg-primary/5 px-2.5 text-xs text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground"
                                >
                                    <MessageSquare className="size-3.5" />
                                    {isArabic ? "عرض المراجعات" : "Read reviews"}
                                </Button>

                                <span className="h-4 w-px bg-border" />

                                <span
                                    className={`inline-flex items-center gap-1.5 text-xs font-medium lg:text-[11px] ${
                                        product.stock > 0
                                            ? "text-emerald-700"
                                            : "text-destructive"
                                    }`}
                                >
                                    <span
                                        className={`size-1.5 rounded-full ${
                                            product.stock > 0
                                                ? "bg-emerald-500"
                                                : "bg-destructive"
                                        }`}
                                    />

                                    {product.stock > 0
                                        ? isArabic
                                            ? "متوفر"
                                            : "In stock"
                                        : isArabic
                                          ? "غير متوفر"
                                          : "Out of stock"}
                                </span>
                            </div>

                            
                            <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground">
                                {product.description[language]}
                            </p>

                            
                            <div className="mt-6 flex flex-wrap items-center gap-3">
                                <span
                                    dir="ltr"
                                    className="text-3xl font-bold tracking-tight text-foreground md:text-4xl"
                                >
                                    {discountedPrice.toFixed(3)} KWD
                                </span>

                                {product.discountPercentage > 0 && (
                                    <>
                                        <span
                                            dir="ltr"
                                            className="text-sm text-muted-foreground line-through"
                                        >
                                            {originalPrice.toFixed(3)} KWD
                                        </span>

                                        <span className="text-xs font-semibold text-primary">
                                            {isArabic
                                                ? `خصم ${product.discountPercentage}%`
                                                : `${product.discountPercentage}% OFF`}
                                        </span>
                                    </>
                                )}
                            </div>

                            
                            <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-border py-5 text-sm">
                                <span>
                                    <span className="text-muted-foreground">
                                        {isArabic ? "الحجم:" : "Size:"}
                                    </span>{" "}
                                    <span className="font-semibold">{size}</span>
                                </span>

                                {product.servings && (
                                    <span>
                                        <span className="text-muted-foreground">
                                            {isArabic ? "الحصص:" : "Servings:"}
                                        </span>{" "}
                                        <span
                                            dir="ltr"
                                            className="font-semibold"
                                        >
                                            {product.servings}
                                        </span>
                                    </span>
                                )}

                                <span>
                                    <span className="text-muted-foreground">
                                        {isArabic ? "النكهة:" : "Flavor:"}
                                    </span>{" "}
                                    <span className="font-semibold">{flavor}</span>
                                </span>
                            </div>

                            
                            <div className="pt-5">
                                <div className="space-y-4">
                                    <div
                                        dir="ltr"
                                        className="flex items-center justify-between gap-4"
                                    >
                                        <div
                                            dir={isArabic ? "rtl" : "ltr"}
                                            className="flex flex-wrap items-center gap-x-1.5"
                                        >
                                            <p className="text-xs font-bold uppercase tracking-[0.14em]">
                                                {isArabic ? "الكمية" : "Quantity"}
                                            </p>

                                            {product.stock > 0 && (
                                                <p className="text-[11px] font-medium text-emerald-600 ">
                                                    {isArabic
                                                        ? `(${product.stock} متوفر)`
                                                        : `(${product.stock} available)`}
                                                </p>
                                            )}
                                        </div>

                                        <div
                                            dir="ltr"
                                            className="flex h-10 items-center border border-border bg-background"
                                        >
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                disabled={
                                                    quantity <= 1 ||
                                                    isOutOfStock ||
                                                    isAddingToCart
                                                }
                                                onClick={decreaseQuantity}
                                                className="h-9 w-10 rounded-none lg:h-8 lg:w-9"
                                            >
                                                <Minus className="size-3.5" />
                                            </Button>

                                            <span
                                                dir="ltr"
                                                className="w-8 text-center text-sm font-bold"
                                            >
                                                {quantity}
                                            </span>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                disabled={
                                                    quantity >= product.stock ||
                                                    isOutOfStock ||
                                                    isAddingToCart
                                                }
                                                onClick={increaseQuantity}
                                                className="h-9 w-10 rounded-none lg:h-8 lg:w-9"
                                            >
                                                <Plus className="size-3.5" />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="flex min-w-0 gap-2">
                                        <Button
                                            type="button"
                                            variant="asymmetric"
                                            size="lg"
                                            disabled={isOutOfStock || isAddingToCart}
                                            onClick={handleAddToCart}
                                            className="h-11 min-w-0 flex-1 rounded-xl gap-2 bg-[#e2a51a] text-xs font-semibold text-black hover:bg-[#c98e10] hover:text-black disabled:opacity-100 sm:text-sm"
                                        >
                                            {isAddingToCart ? (
                                                <Loader2 className="size-4 animate-spin" />
                                            ) : (
                                                <ShoppingCart className="size-4" />
                                            )}
                                            <span>
                                                {isAddingToCart
                                                    ? isArabic
                                                        ? "جاري الإضافة..."
                                                        : "Adding..."
                                                    : isOutOfStock
                                                      ? isArabic
                                                          ? "غير متوفر"
                                                          : "Out of stock"
                                                      : isArabic
                                                        ? "أضف إلى السلة"
                                                        : "Add to cart"}
                                            </span>
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="asymmetric"
                                            size="lg"
                                            disabled={isOutOfStock}
                                            onClick={handleBuyNow}
                                            className="h-11 min-w-0 flex-1 rounded-xl gap-2 text-xs font-semibold sm:text-sm"
                                        >
                                            <ShoppingBag className="size-4" />
                                            <span>
                                                {isArabic ? "اطلب الآن" : "Buy now"}
                                            </span>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            
            <ProductAddOns />

            
            <section
                ref={reviewsSectionRef}
                className="scroll-mt-[104px] border-t border-border bg-secondary/15 py-10 md:scroll-mt-20 md:py-14"
            >
                <div className="wrapper">
                    
                    <div className="flex border-b border-border">
                        <button
                            type="button"
                            onClick={() => setActiveTab("description")}
                            className={`relative px-1 pb-4 text-sm font-bold transition-colors ${
                                activeTab === "description"
                                    ? "text-primary"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {isArabic ? "الوصف" : "Description"}

                            {activeTab === "description" && (
                                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab("reviews")}
                            className={`relative ms-8 px-1 pb-4 text-sm font-bold transition-colors ${
                                activeTab === "reviews"
                                    ? "text-primary"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {isArabic
                                ? `المراجعات (${product.numReviews})`
                                : `Reviews (${product.numReviews})`}

                            {activeTab === "reviews" && (
                                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary" />
                            )}
                        </button>
                    </div>

                    
                    <div className="pt-8">
                        {activeTab === "description" ? (
                            <div className="max-w-3xl">
                                <h2 className="text-xl font-bold tracking-tight md:text-2xl">
                                    {isArabic
                                        ? "عن هذه الكعكة"
                                        : "About this cake"}
                                </h2>

                                <p className="mt-4 text-sm leading-7 text-muted-foreground md:text-base">
                                    {product.description[language]}
                                </p>

                                {product.tags?.length > 0 && (
                                    <div className="mt-6 flex flex-wrap items-center gap-2">
                                        <Tag className="me-1 size-4 text-primary" />

                                        {product.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-none rounded-tl-md rounded-tr-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
                                    <Detail
                                        label={isArabic ? "الفئة" : "Category"}
                                        value={product.category.name[language]}
                                    />

                                    <Detail
                                        label={isArabic ? "النكهة" : "Flavor"}
                                        value={flavor}
                                    />

                                    <Detail
                                        label={isArabic ? "الحجم" : "Size"}
                                        value={size}
                                    />

                                    <Detail
                                        label={isArabic ? "الحصص" : "Servings"}
                                        value={product.servings}
                                    />

                                    <Detail
                                        label={isArabic ? "التقييم" : "Rating"}
                                        value={`${Number(
                                            product.avgRating,
                                        ).toFixed(1)} / 5`}
                                    />

                                    <Detail
                                        label={
                                            isArabic ? "المراجعات" : "Reviews"
                                        }
                                        value={product.numReviews}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="max-w-5xl">
                                <ProductReviews
                                    slug={slug}
                                    canReview={canReview}
                                    hasReviewed={hasReviewed}
                                    onWriteReview={handleWriteReview}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <ReviewFormModal
                open={isReviewModalOpen}
                onOpenChange={setIsReviewModalOpen}
                slug={slug}
                cakeName={product?.name?.[isArabic ? "ar" : "en"]}
            />
        </main>
        </>
    );
};

const Detail = ({ label, value }) => {
    return (
        <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {label}
            </p>

            <p className="mt-1.5 text-sm font-semibold text-foreground">
                {value}
            </p>
        </div>
    );
};

export default ProductDetails;
