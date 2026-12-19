import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
    BadgeCheck,
    Copy,
    Loader2,
    Mail,
    MoreHorizontal,
    Phone,
    Search,
    ShoppingBag,
    Users,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useGet from "@/hooks/useGet";
import { useAdminTranslation } from "@/utils/adminTranslation";
import { useLanguage } from "@/context/LanguageContext";

const formatPrice = (value) => `${Number(value ?? 0).toFixed(3)} KWD`;

const formatDate = (value, language) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString(
        language === "ar" ? "ar-KW" : "en-US",
        {
        year: "numeric",
        month: "short",
        day: "numeric",
        },
    );
};

const SORT_OPTIONS = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "orders-high", label: "Most orders" },
    { value: "spend-high", label: "Highest spend" },
    { value: "name-asc", label: "Name A–Z" },
];

const CustomerActions = ({ customer }) => {
    const navigate = useNavigate();
    const tx = useAdminTranslation();

    const copy = async (value, what) => {
        if (!value) {
            toast.error(
                tx(what === "email" ? "No email to copy" : "No phone to copy"),
            );
            return;
        }

        try {
            await navigator.clipboard.writeText(String(value));
            toast.success(tx(`Copied ${what}`));
        } catch {
            toast.error(tx(`Unable to copy ${what}`));
        }
    };

    return (
        <div
            className="flex justify-end"
            onClick={(event) => event.stopPropagation()}
        >
            <DropdownMenu>
                
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-lg px-2"
                            aria-label={tx("Customer actions")}
                            title={tx("Customer actions")}
                        >
                            <MoreHorizontal className="size-4" />
                        </Button>
                    }
                />

                <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>
                            {customer.username}
                        </DropdownMenuLabel>

                        <DropdownMenuItem
                            onClick={() =>
                                navigate(
                                    `/admin/orders?search=${encodeURIComponent(customer.email)}`,
                                )
                            }
                        >
                            <ShoppingBag />
                            {tx("View their orders")}
                        </DropdownMenuItem>

                        <DropdownMenuItem
                            onClick={() => copy(customer.email, "email")}
                        >
                            <Copy />
                            {tx("Copy email")}
                        </DropdownMenuItem>

                        {customer.phone && (
                            <DropdownMenuItem
                                onClick={() => copy(customer.phone, "phone")}
                            >
                                <Copy />
                                {tx("Copy phone")}
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />

                    <DropdownMenuGroup>
                        <DropdownMenuLabel>{tx("Contact")}</DropdownMenuLabel>

                        <DropdownMenuItem
                            render={
                                <a href={`mailto:${customer.email}`} />
                            }
                        >
                            <Mail />
                            {tx("Email customer")}
                        </DropdownMenuItem>

                        {customer.phone && (
                            <DropdownMenuItem
                                render={
                                    <a
                                        href={`tel:${customer.phone}`}
                                    />
                                }
                            >
                                <Phone />
                                {tx("Call customer")}
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
};

export default function Customers() {
    const { language } = useLanguage();
    const tx = useAdminTranslation();
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("newest");

    const { data, isLoading, isError, refetch } = useGet({
        url: "/admin/customers",
        queryKey: ["admin", "customers"],
        retry: false,
    });

    const customers = useMemo(() => data?.data ?? [], [data]);

    const stats = useMemo(() => {

        const shoppers = customers.filter((c) => !c.isStaff);
        const withOrders = shoppers.filter((c) => c.totalOrders > 0).length;
        const repeat = shoppers.filter((c) => c.totalOrders > 1).length;
        const revenue = customers.reduce(
            (sum, c) => sum + Number(c.paidAmount ?? 0),
            0,
        );

        return {
            total: shoppers.length,
            withOrders,
            repeat,
            revenue,
        };
    }, [customers]);

    const visibleCustomers = useMemo(() => {
        const query = search.trim().toLowerCase();

        const filtered = customers.filter((customer) => {
            if (!query) return true;

            return [customer.username, customer.email, customer.phone].some(
                (value) =>
                    String(value ?? "")
                        .toLowerCase()
                        .includes(query),
            );
        });

        const sorted = [...filtered];

        switch (sort) {
            case "oldest":
                sorted.sort(
                    (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
                );
                break;
            case "orders-high":
                sorted.sort((a, b) => b.totalOrders - a.totalOrders);
                break;
            case "spend-high":
                sorted.sort((a, b) => b.paidAmount - a.paidAmount);
                break;
            case "name-asc":
                sorted.sort((a, b) =>
                    String(a.username ?? "").localeCompare(
                        String(b.username ?? ""),
                        language === "ar" ? "ar" : "en",
                    ),
                );
                break;
            default:
                sorted.sort(
                    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
                );
        }

        return sorted;
    }, [customers, language, search, sort]);

    if (isLoading) {
        return (
            <div className="flex min-h-60 items-center justify-center">
                <Loader2 className="size-7 animate-spin text-primary" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-2xl border bg-background p-10 text-center">
                <h2 className="text-lg font-bold text-foreground">
                    {tx("Failed to load customers")}
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                    {tx("Something went wrong while fetching customers.")}
                </p>

                <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => refetch()}
                >
                    {tx("Try again")}
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    {tx("Customers")}
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    {tx("Everyone who has an account on your store.")}
                </p>
            </div>

            
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border bg-background p-5">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            {tx("Shoppers")}
                        </span>

                        <Users className="size-4 text-muted-foreground" />
                    </div>

                    <p className="mt-2 text-2xl font-bold text-foreground">
                        {stats.total}
                    </p>
                </div>

                <div className="rounded-2xl border bg-background p-5">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            {tx("Have ordered")}
                        </span>

                        <ShoppingBag className="size-4 text-muted-foreground" />
                    </div>

                    <p className="mt-2 text-2xl font-bold text-foreground">
                        {stats.withOrders}
                    </p>
                </div>

                <div className="rounded-2xl border bg-background p-5">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            {tx("Repeat customers")}
                        </span>

                        <BadgeCheck className="size-4 text-muted-foreground" />
                    </div>

                    <p className="mt-2 text-2xl font-bold text-foreground">
                        {stats.repeat}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                        {tx("Ordered more than once")}
                    </p>
                </div>

                <div className="rounded-2xl border bg-background p-5">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            {tx("Lifetime value")}
                        </span>

                        <ShoppingBag className="size-4 text-muted-foreground" />
                    </div>

                    <p className="mt-2 text-2xl font-bold text-foreground">
                        {formatPrice(stats.revenue)}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                        {tx("Sum of every order total")}
                    </p>
                </div>
            </div>

            
            <div className="flex flex-col gap-3 rounded-2xl border bg-background p-5 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={tx("Search by name, email, or phone...")}
                        className="h-11 rounded-xl pl-11 pr-4 text-[15px] shadow-none"
                    />
                </div>

                <Select value={sort} onValueChange={setSort}>
                    <SelectTrigger className="h-11 w-full rounded-xl sm:w-48">
                        <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                        {SORT_OPTIONS.map((option) => (
                            <SelectItem
                                key={option.value}
                                value={option.value}
                            >
                                {tx(option.label)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            
            {visibleCustomers.length === 0 ? (
                <div className="rounded-2xl border bg-background p-10 text-center">
                    <h2 className="text-lg font-bold text-foreground">
                        {customers.length === 0
                            ? tx("No customers yet")
                            : tx("No results")}
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        {customers.length === 0
                            ? tx("People who register on your store will appear here.")
                            : tx("No customers match your search.")}
                    </p>

                    {customers.length > 0 && search && (
                        <Button
                            variant="outline"
                            className="mt-4"
                            onClick={() => setSearch("")}
                        >
                            {tx("Clear search")}
                        </Button>
                    )}
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border bg-card">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="h-12 px-5">
                                        {tx("Customer")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Phone")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Orders")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Total spent")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Last order")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5">
                                        {tx("Joined")}
                                    </TableHead>

                                    <TableHead className="h-12 px-5 text-right">
                                        {tx("Actions")}
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {visibleCustomers.map((customer) => (
                                    <TableRow key={customer._id}>
                                        <TableCell className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                                    {String(
                                                        customer.username ?? "?",
                                                    )
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="truncate font-medium text-foreground">
                                                            {customer.username}
                                                        </span>

                                                        {customer.isVerified && (
                                                            <BadgeCheck
                                                                className="size-3.5 shrink-0 text-primary"
                                                                aria-label={tx("Verified")}
                                                            />
                                                        )}

                                                        {customer.isStaff && (
                                                            <Badge variant="secondary">
                                                                {tx("Staff")}
                                                            </Badge>
                                                        )}
                                                    </div>

                                                    <div className="truncate text-xs text-muted-foreground">
                                                        {customer.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="px-5 py-4 text-sm text-muted-foreground">
                                            {customer.phone || "—"}
                                        </TableCell>

                                        <TableCell className="px-5 py-4">
                                            {customer.totalOrders > 0 ? (
                                                <Badge>
                                                    {customer.totalOrders}
                                                </Badge>
                                            ) : (
                                                <span className="text-sm text-muted-foreground">
                                                {tx("None")}
                                                </span>
                                            )}
                                        </TableCell>

                                        <TableCell className="px-5 py-4 font-medium text-foreground">
                                            {formatPrice(customer.paidAmount)}
                                        </TableCell>

                                        <TableCell className="px-5 py-4 text-sm text-muted-foreground">
                                            {formatDate(customer.lastOrderAt, language)}
                                        </TableCell>

                                        <TableCell className="px-5 py-4 text-sm text-muted-foreground">
                                            {formatDate(customer.createdAt, language)}
                                        </TableCell>

                                        <TableCell className="px-5 py-4">
                                            <CustomerActions
                                                customer={customer}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            )}
        </div>
    );
}
