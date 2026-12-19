import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
    Bell,
    Cake,
    ChevronDown,
    LayoutDashboard,
    Languages,
    Menu,
    PackagePlus,
    ShoppingBag,
    Tags,
    TicketPercent,
    Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useLanguage } from "@/context/LanguageContext";
import useGet from "@/hooks/useGet";

const navigationGroups = [
    {
        title: "orders",
        icon: ShoppingBag,
        items: [
            { title: "allOrders", path: "/admin/orders", countKey: "all" },
            {
                title: "pending",
                path: "/admin/orders/pending",
                countKey: "pending",
            },
            {
                title: "confirmed",
                path: "/admin/orders/confirmed",
                countKey: "confirmed",
            },
            {
                title: "outForDelivery",
                path: "/admin/orders/out-for-delivery",
                countKey: "out_for_delivery",
            },
            {
                title: "delivered",
                path: "/admin/orders/delivered",
                countKey: "delivered",
            },
            {
                title: "cancelled",
                path: "/admin/orders/cancelled",
                countKey: "cancelled",
            },
        ],
    },
    {
        title: "cakes",
        icon: Cake,
        items: [
            { title: "allCakes", path: "/admin/cakes" },
            { title: "addCake", path: "/admin/cakes/add" },
        ],
    },
    {
        title: "categories",
        icon: Tags,
        items: [
            { title: "allCategories", path: "/admin/categories" },
            { title: "addCategory", path: "/admin/categories/add" },
        ],
    },
    {
        title: "addOns",
        icon: PackagePlus,
        items: [
            { title: "allAddOns", path: "/admin/add-ons" },
            { title: "addAddOn", path: "/admin/add-ons/add" },
        ],
    },
];

const simpleNavigation = [
    {
        title: "customers",
        path: "/admin/customers",
        icon: Users,
    },
    {
        title: "coupons",
        path: "/admin/coupons",
        icon: TicketPercent,
    },
];

function SidebarContent({ onNavigate, orderCounts, statsError }) {
    const location = useLocation();
    const { t } = useLanguage();

    const isGroupActive = (items) =>
        items.some((item) => {
            return (
                location.pathname === item.path ||
                location.pathname.startsWith(`${item.path}/`)
            );
        });

    return (
        <div className="flex h-full flex-col">
            
            <div className="flex h-20 items-center justify-start border-b px-5">
                <NavLink
                    to="/"
                    onClick={onNavigate}
                    className="flex items-center gap-3"
                >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-tl-2xl rounded-tr-2xl bg-primary text-primary-foreground">
                        <Cake className="size-5" />
                    </div>

                    <div className="flex flex-col">
                        <span className="font-semibold leading-none tracking-tight">
                            AtoZ KWT
                        </span>

                        <span className="mt-1 text-xs text-muted-foreground">
                            {t.admin.panel}
                        </span>
                    </div>
                </NavLink>
            </div>

            
            <div className="flex-1 overflow-y-auto px-3 py-5">
                <div className="space-y-2">
                    
                    <NavLink
                        to="/admin"
                        onClick={onNavigate}
                        end
                        className={({ isActive }) =>
                            `group flex h-11 items-center gap-3 rounded-xl px-3 transition-colors ${
                                isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`
                        }
                    >
                        <LayoutDashboard className="size-5 shrink-0" />

                        <span className="text-sm font-medium">{t.admin.dashboard}</span>
                    </NavLink>

                    
                    {navigationGroups.map((group) => {
                        const Icon = group.icon;
                        const active = isGroupActive(group.items);

                        return (
                            <Collapsible
                                key={group.title}
                                defaultOpen={active}
                                className="w-full"
                            >
                                <CollapsibleTrigger
                                    className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-start transition-colors ${
                                        active
                                            ? "text-foreground"
                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                    }`}
                                >
                                    <Icon className="size-5 shrink-0" />

                                    <span className="flex-1 text-sm font-medium">
                                        {t.admin.navigation[group.title]}
                                    </span>

                                    <ChevronDown className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                                </CollapsibleTrigger>

                                <CollapsibleContent>
                                    <div className="ms-5 mt-1 space-y-1 border-s ps-3">
                                        {group.items.map((item) => (
                                            <NavLink
                                                key={item.path}
                                                to={item.path}
                                                onClick={onNavigate}
                                                end
                                                className={({ isActive }) =>
                                                    `flex min-h-9 items-center rounded-lg px-3 text-sm transition-colors ${
                                                        isActive
                                                            ? "bg-primary text-primary-foreground"
                                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                                    }`
                                                }
                                            >
                                                <span className="flex-1">
                                                    {t.admin.navigation[item.title]}
                                                </span>
                                                {item.countKey && (
                                                    <span
                                                        className="text-xs opacity-80"
                                                        title={
                                                            statsError
                                                                ? t.admin.orderCountsUnavailable
                                                                : undefined
                                                        }
                                                    >
                                                        ({orderCounts
                                                            ? orderCounts[item.countKey] ?? 0
                                                            : "—"})
                                                    </span>
                                                )}
                                            </NavLink>
                                        ))}
                                    </div>
                                </CollapsibleContent>
                            </Collapsible>
                        );
                    })}

                    
                    <div className="pt-2">
                        {simpleNavigation.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={onNavigate}
                                    end
                                    className={({ isActive }) =>
                                        `group flex h-11 items-center gap-3 rounded-xl px-3 transition-colors ${
                                            isActive
                                                ? "bg-primary text-primary-foreground"
                                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        }`
                                    }
                                >
                                    <Icon className="size-5 shrink-0" />

                                    <span className="text-sm font-medium">
                                        {t.admin.navigation[item.title]}
                                    </span>
                                </NavLink>
                            );
                        })}
                    </div>
                </div>
            </div>

            
            <div className="border-t p-3">
                <div className="rounded-xl bg-muted/60 p-3">
                    <p className="text-xs font-medium">AtoZ KWT Admin</p>

                    <p className="mt-1 text-xs text-muted-foreground">
                        {t.admin.manageStore}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function AdminDashboardLayout() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { language, toggleLanguage, t } = useLanguage();
    const navigate = useNavigate();
    const isArabic = language === "ar";
    const { data: statsData, isError: statsError } = useGet({
        url: "/admin/stats",
        queryKey: ["admin-stats"],
        retry: false,
        refetchInterval: 30_000,
        refetchIntervalInBackground: false,
    });
    const orderCounts = statsData?.data?.orderCounts;
    const pendingOrderCount = statsData?.data?.pendingOrders;

    return (
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <div className="min-h-screen bg-muted/30">
                
                <aside className="fixed inset-y-0 inset-s-0 z-40 hidden w-64 border-e bg-background lg:block">
                    <SidebarContent
                        orderCounts={orderCounts}
                        statsError={statsError}
                    />
                </aside>

                
                <SheetContent side={isArabic ? "right" : "left"} className="w-72 p-0">
                    <SidebarContent
                        onNavigate={() => setMobileOpen(false)}
                        orderCounts={orderCounts}
                        statsError={statsError}
                    />
                </SheetContent>

                
                <div className="min-h-screen lg:ps-64">
                    
                    <header className="sticky top-0 z-30 flex h-20 items-center border-b bg-background/95 px-4 backdrop-blur md:px-6">
                        <div className="flex items-center gap-3">
                            
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="lg:hidden"
                                    aria-label="Open menu"
                                >
                                    <Menu className="size-5" />
                                </Button>
                            </SheetTrigger>

                        <div>
                            <h1 className="text-lg font-semibold">
                                {t.admin.title}
                            </h1>

                            <p className="hidden text-xs text-muted-foreground sm:block">
                                {t.admin.subtitle}
                            </p>
                        </div>
                    </div>

                    <div className="ms-auto flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={toggleLanguage}
                            aria-label={t.admin.language}
                        >
                            <Languages className="size-4" />
                            {t.admin.language}
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="relative"
                            aria-label={
                                pendingOrderCount === undefined
                                    ? t.admin.notifications
                                    : `${pendingOrderCount} ${t.admin.newOrdersAwaitingProcessing}`
                            }
                            onClick={() => navigate("/admin/orders/pending")}
                        >
                            <Bell className="size-5" />

                            {pendingOrderCount > 0 && (
                                <span className="absolute -end-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-none text-destructive-foreground ring-2 ring-background">
                                    {pendingOrderCount.toLocaleString(
                                        isArabic ? "ar-KW" : "en-US",
                                    )}
                                </span>
                            )}
                        </Button>

                    </div>
                </header>

                
                <main className="p-4 md:p-6">
                    <Outlet />
                </main>
            </div>
            </div>
        </Sheet>
    );
}
