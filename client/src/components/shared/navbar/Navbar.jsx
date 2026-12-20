import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
    Languages,
    LayoutGrid,
    Loader2,
    LogOut,
    Package,
    Search,
    ShoppingCart,
    User,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import atoZLogo from "@/assets/pnga2z.png";
import useAuth from "@/hooks/useAuth";
import useGet from "@/hooks/useGet";
import usePost from "@/hooks/usePost";
import useSearchEvent from "@/hooks/useSearchEvent";
import useFormTracking from "@/hooks/useFormTracking";
import { useLanguage } from "@/context/LanguageContext";
import {
    getCartItemCount,
    getGuestCartCount,
    subscribeGuestCart,
} from "@/utils/guestCart";

const Navbar = () => {
    const searchInputRef = useRef(null);
    const searchContainerRef = useRef(null);
    
    // Initialize form tracking for search and other forms
    useFormTracking();

    const navigate = useNavigate();
    const location = useLocation();
    const isHomePage = location.pathname === "/";
    const [isScrolled, setIsScrolled] = useState(
        () => typeof window !== "undefined" && window.scrollY > 12,
    );

    
    const searchFromUrl =
        location.pathname === "/search"
            ? new URLSearchParams(location.search).get("query") ??
              new URLSearchParams(location.search).get("search")
            : "";

    const [search, setSearch] = useState(searchFromUrl);
    const [searchSubmitted, setSearchSubmitted] = useState(false);
    const [prevUrlSearch, setPrevUrlSearch] = useState(searchFromUrl);
    const [searchFocused, setSearchFocused] = useState(false);
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useSearchEvent({ trigger: searchSubmitted, searchTerm: search });

    if (searchFromUrl !== prevUrlSearch) {
        setPrevUrlSearch(searchFromUrl);
        setSearch(searchFromUrl);
    }

    const { language, toggleLanguage, t } = useLanguage();
    const isArabic = language === "ar";
    const trimmedSearch = search.trim();
    const isTransparentHome = isHomePage && !isScrolled;

    useEffect(() => {
        const updateScrollState = () => {
            const nextIsScrolled = window.scrollY > 12;
            setIsScrolled((current) =>
                current === nextIsScrolled ? current : nextIsScrolled,
            );
        };

        updateScrollState();
        window.addEventListener("scroll", updateScrollState, {
            passive: true,
        });

        return () =>
            window.removeEventListener("scroll", updateScrollState);
    }, [location.pathname]);

    useEffect(() => {
        const timeoutId = window.setTimeout(
            () => setDebouncedSearch(trimmedSearch),
            300,
        );

        return () => window.clearTimeout(timeoutId);
    }, [trimmedSearch]);

    useEffect(() => {
        const closeSearchOnOutsideClick = (event) => {
            if (!searchContainerRef.current?.contains(event.target)) {
                setSearchFocused(false);
            }
        };

        document.addEventListener("pointerdown", closeSearchOnOutsideClick);

        return () => {
            document.removeEventListener(
                "pointerdown",
                closeSearchOnOutsideClick,
            );
        };
    }, []);

    const { isAuthenticated, isLoading, user, clearUser } = useAuth();

    const isAdmin = user?.role === "admin";
    const isCustomer = user?.role === "user";
    const isGuest = !isLoading && !isAuthenticated;

    const queryClient = useQueryClient();
    const [guestCartCount, setGuestCartCount] = useState(() => getGuestCartCount());

    useEffect(() => {
        if (!isGuest) return undefined;
        setGuestCartCount(getGuestCartCount());
        return subscribeGuestCart((cart) => setGuestCartCount(getGuestCartCount(cart)));
    }, [isGuest]);

    const { data: cartResponse } = useGet({
        url: "/cart",
        queryKey: ["cart"],
        enabled: isCustomer,
        retry: false,
    });

    const cartCount = isCustomer
        ? (cartResponse?.data?.totalItems ??
          getCartItemCount(cartResponse?.data))
        : guestCartCount;

    const {
        data: suggestionsResponse,
        isFetching: isFetchingSuggestions,
        isError: isSuggestionsError,
    } = useGet({
        url: "/cakes",
        params: {
            search: debouncedSearch,
            limit: 5,
        },
        queryKey: ["cake-search-suggestions", debouncedSearch],
        enabled:
            searchFocused &&
            trimmedSearch.length >= 2 &&
            trimmedSearch === debouncedSearch,
    });

    const suggestions = suggestionsResponse?.data ?? [];
    const showSearchSuggestions =
        searchFocused && trimmedSearch.length >= 2;
    const isLoadingSuggestions =
        showSearchSuggestions &&
        (trimmedSearch !== debouncedSearch || isFetchingSuggestions);

    const { mutate: logoutUser, isPending: isLoggingOut } = usePost({
        url: "/auth/logout",
        onSuccess: () => {
            clearUser();
            queryClient.removeQueries({ queryKey: ["cart"] });
        },
    });

    useEffect(() => {
        const onKeyDown = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === "k") {
                event.preventDefault();
                searchInputRef.current?.focus();
            }
        };

        window.addEventListener("keydown", onKeyDown);

        return () => {
            window.removeEventListener("keydown", onKeyDown);
        };
    }, []);



    useEffect(() => {
        const handleKeyDown = (event) => {
            const target = event.target;

            const isTyping =
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement ||
                target instanceof HTMLSelectElement ||
                target?.isContentEditable;

            if (event.key === "/" && !isTyping) {
                event.preventDefault();
                searchInputRef.current?.focus();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const handleLogout = () => {
        logoutUser();
    };

    const handleSearch = (event) => {
        setSearchSubmitted(true);
        event.preventDefault();

        const term = search.trim();

        if (!term) {
            searchInputRef.current?.focus();
            return;
        }

        setSearchFocused(false);
        navigate(`/search?query=${encodeURIComponent(term)}`);
    };

    return (
        <header
            className={`fixed inset-x-0 top-0 z-50 text-foreground transition-[background-color,backdrop-filter,box-shadow] duration-300 ${
                isTransparentHome
                    ? "bg-transparent shadow-none backdrop-blur-none"
                    : "bg-background/95 shadow-sm backdrop-blur-md"
            }`}
        >
            <div className="wrapper flex h-[96px] flex-wrap content-start items-center gap-x-2 gap-y-1 pt-1 md:h-17 md:flex-nowrap md:gap-4 md:pt-0">
                
                <Link
                    to="/"
                    aria-label="AtoZ KWT home"
                    className="order-1 flex shrink-0 items-center gap-2 md:order-none"
                >
                    <img
                        src={atoZLogo}
                        alt="AtoZ KWT logo"
                        className="h-10 w-10 object-contain sm:h-12 sm:w-12 md:h-15 md:w-15"
                    />

                    <span className="text-base font-bold tracking-tight sm:text-xl">
                        AtoZ KWT
                    </span>
                </Link>



                
                <form
                    onSubmit={handleSearch}
                    className="order-3 w-full min-w-0 basis-full md:order-none md:mx-auto md:max-w-xl md:basis-auto"
                    role="search"
                >
                    <div ref={searchContainerRef} className="relative">
                        <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                            ref={searchInputRef}
                            dir="auto"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setSearchFocused(true);
                            }}
                            onFocus={() => setSearchFocused(true)}
                            onKeyDown={(event) => {
                                if (event.key === "Escape") {
                                    setSearchFocused(false);
                                }
                            }}
                            placeholder={t.nav.search}
                            aria-label={t.nav.search}
                            aria-autocomplete="list"
                            aria-expanded={showSearchSuggestions}
                            aria-controls="navbar-search-suggestions"
                            autoComplete="off"
                            className="h-9 rounded-none rounded-tl-xl rounded-tr-xl border-border bg-card ps-10 pe-24 text-start text-foreground shadow-none transition-all duration-300 placeholder:text-muted-foreground [direction:inherit] focus-visible:ring-1 focus-visible:ring-primary/30"
                        />

                        <Button
                            type="submit"
                            variant="asymmetric"
                            aria-label={isArabic ? "بحث" : "Search"}
                            title={isArabic ? "بحث" : "Search"}
                            className="absolute inset-y-0 end-0 h-full w-20 rounded-none rounded-tr-xl px-2"
                        >
                            {isArabic ? "بحث" : "Search"}
                        </Button>

                        {showSearchSuggestions && (
                            <div
                                id="navbar-search-suggestions"
                                dir={isArabic ? "rtl" : "ltr"}
                                role="listbox"
                                className="absolute inset-x-0 top-full z-50 mt-1 max-h-[70vh] overflow-y-auto rounded-none rounded-tl-xl rounded-tr-xl border border-border bg-card shadow-lg"
                            >
                                {isLoadingSuggestions ? (
                                    <div className="flex items-center justify-center gap-2 px-4 py-5 text-sm text-muted-foreground">
                                        <Loader2 className="size-4 animate-spin text-primary" />
                                        {isArabic
                                            ? "جارٍ البحث..."
                                            : "Searching..."}
                                    </div>
                                ) : trimmedSearch === debouncedSearch &&
                                  isSuggestionsError ? (
                                    <p className="px-4 py-5 text-sm text-destructive">
                                        {isArabic
                                            ? "تعذر تحميل اقتراحات البحث."
                                            : "Unable to load search suggestions."}
                                    </p>
                                ) : trimmedSearch === debouncedSearch &&
                                  suggestions.length === 0 ? (
                                    <p className="px-4 py-5 text-sm text-muted-foreground">
                                        {isArabic
                                            ? "لا توجد منتجات مطابقة."
                                            : "No products found."}
                                    </p>
                                ) : (
                                    suggestions.map((cake) => {
                                        const name =
                                            cake.name?.[language] ||
                                            cake.name?.en ||
                                            cake.name?.ar ||
                                            "";
                                        const image = cake.images?.[0]?.url;

                                        return (
                                            <Link
                                                key={cake._id}
                                                to={`/cake/${cake.slug}`}
                                                role="option"
                                                aria-selected="false"
                                                onClick={() =>
                                                    setSearchFocused(false)
                                                }
                                                className="flex items-center gap-3 border-b border-border p-3 text-start transition-colors last:border-b-0 hover:bg-secondary"
                                            >
                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt=""
                                                        className="size-12 shrink-0 rounded-lg bg-secondary object-cover"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div className="size-12 shrink-0 rounded-lg bg-secondary" />
                                                )}
                                                <span className="min-w-0 truncate text-sm font-medium text-foreground">
                                                    {name}
                                                </span>
                                            </Link>
                                        );
                                    })
                                )}
                            </div>
                        )}
                    </div>
                </form>

                
                <Link to="/order-tracking" className="order-2 hidden shrink-0 md:order-none md:block">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={isArabic ? "تتبع الطلب" : "Track order"}
                        title={isArabic ? "تتبع الطلب" : "Track order"}
                        className="cursor-pointer text-foreground hover:bg-secondary hover:text-foreground"
                    >
                        <Package className="h-5 w-5" />
                    </Button>
                </Link>

                
                <div className="order-2 ml-auto flex shrink-0 items-center gap-1 md:order-none md:ml-0">
                    
                    {(isCustomer || isGuest) && (
                        <Link to="/cart" className="relative hidden md:block">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="cursor-pointer text-foreground hover:bg-secondary hover:text-foreground"
                            >
                                <ShoppingCart className="h-5 w-5" />

                                {cartCount > 0 && (
                                    <span
                                        dir="ltr"
                                        className="absolute -top-0.5 inset-e-0 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white"
                                    >
                                        {cartCount > 99 ? "99+" : cartCount}
                                    </span>
                                )}
                            </Button>
                        </Link>
                    )}

                    
                    {isLoading ? null : isAuthenticated ? (
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="hidden cursor-pointer text-foreground hover:bg-secondary hover:text-foreground md:inline-flex"
                                >
                                    <User className="h-5 w-5" />
                                </Button>
                            </PopoverTrigger>

                            <PopoverContent
                                side="bottom"
                                align="end"
                                sideOffset={10}
                                className="w-56 rounded-2xl p-2"
                            >
                                
                                <div className="flex items-center gap-3 rounded-xl bg-secondary/60 p-3">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-tl-xl rounded-tr-xl bg-primary text-primary-foreground">
                                        <User className="size-4" />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-foreground">
                                            {isArabic ? "حسابي" : "My account"}
                                        </p>

                                        <p className="text-[11px] text-muted-foreground">
                                            {isArabic
                                                ? "إدارة حسابك"
                                                : "Manage your account"}
                                        </p>
                                    </div>
                                </div>

                                
                                <div className="mt-2 space-y-1">
                                    <Link
                                        to={isAdmin ? "/admin" : "/dashboard"}
                                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                                    >
                                        <LayoutGrid className="size-4" />

                                        {isAdmin
                                            ? isArabic
                                                ? "لوحة الإدارة"
                                                : "Admin Panel"
                                            : isArabic
                                              ? "لوحة التحكم"
                                              : "Dashboard"}
                                    </Link>

                                    <button
                                        type="button"
                                        disabled={isLoggingOut}
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-none disabled:opacity-50"
                                    >
                                        <LogOut className="size-4" />

                                        {isLoggingOut
                                            ? isArabic
                                                ? "جاري تسجيل الخروج..."
                                                : "Logging out..."
                                            : isArabic
                                              ? "تسجيل الخروج"
                                              : "Logout"}
                                    </button>
                                </div>
                            </PopoverContent>
                        </Popover>
                    ) : (
                        <Link to="/auth/login" className="hidden md:block">
                            <Button
                                type="button"
                                variant="outline-asymmetric"
                                className="h-7 bg-card px-2.5 text-foreground sm:h-8 sm:px-3"
                            >
                                <User className="h-4 w-4" />

                                <span className="hidden sm:inline">
                                    {isArabic ? "تسجيل الدخول" : "Login"}
                                </span>
                            </Button>
                        </Link>
                    )}

                    
                    <Button
                        type="button"
                        variant="outline-asymmetric"
                        onClick={toggleLanguage}
                        className="bg-card px-2.5 text-foreground sm:px-3"
                    >
                        <Languages className="h-4 w-4" />

                        <span>
                            {t.nav.language}
                        </span>
                    </Button>

                </div>
            </div>
        </header>
    );
};

export default Navbar;
