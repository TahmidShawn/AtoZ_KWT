import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Edit, Loader2, Plus, TicketPercent, Trash2 } from "lucide-react";
import { toast } from "sonner";

import api from "@/api/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import useGet from "@/hooks/useGet";
import { useAdminTranslation } from "@/utils/adminTranslation";

const emptyForm = {
    code: "",
    type: "percentage",
    value: "",
    expiresAt: "",
    minimumOrderAmount: "",
    usageLimitPerUser: "",
    isActive: true,
};

const formatPrice = (value) => `${Number(value ?? 0).toFixed(3)} KWD`;

const dateInputValue = (value) => {
    if (!value) {
        return "";
    }

    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Kuwait",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date(value));
    const dateParts = Object.fromEntries(
        parts.map(({ type, value: partValue }) => [type, partValue]),
    );

    return `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
};

export default function Coupons() {
    const tx = useAdminTranslation();
    const queryClient = useQueryClient();
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [couponToDelete, setCouponToDelete] = useState(null);

    const {
        data: couponsResponse,
        isLoading,
        isError,
        refetch,
    } = useGet({
        url: "/admin/coupons",
        queryKey: ["admin", "coupons"],
        retry: false,
    });

    const coupons = couponsResponse?.data ?? [];

    const { mutate: saveCoupon, isPending: isSaving } = useMutation({
        mutationFn: async ({ id, payload }) => {
            const response = id
                ? await api.put(`/admin/coupons/${id}`, payload)
                : await api.post("/admin/coupons", payload);
            return response.data;
        },
        onSuccess: (response) => {
            toast.success(tx(response?.message || "Coupon saved successfully"));
            setForm(emptyForm);
            setEditingId(null);
            queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
        },
        onError: (error) => {
            toast.error(
                tx(error?.response?.data?.message || "Failed to save coupon"),
            );
        },
    });

    const { mutate: updateCouponStatus, isPending: isUpdatingStatus } =
        useMutation({
            mutationFn: async ({ coupon, isActive }) => {
                const response = await api.put(
                    `/admin/coupons/${coupon._id}`,
                    { isActive },
                );
                return response.data;
            },
            onSuccess: (response) => {
                toast.success(
                    tx(response?.message || "Coupon status updated"),
                );
                queryClient.invalidateQueries({
                    queryKey: ["admin", "coupons"],
                });
            },
            onError: (error) => {
                toast.error(
                    tx(
                        error?.response?.data?.message ||
                            "Failed to update coupon status",
                    ),
                );
            },
        });

    const { mutate: deleteCoupon, isPending: isDeleting } = useMutation({
        mutationFn: async (couponId) => {
            const response = await api.delete(`/admin/coupons/${couponId}`);
            return response.data;
        },
        onSuccess: (response) => {
            toast.success(
                tx(response?.message || "Coupon deleted successfully"),
            );
            setCouponToDelete(null);
            queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
        },
        onError: (error) => {
            toast.error(
                tx(
                    error?.response?.data?.message ||
                        "Failed to delete coupon",
                ),
            );
        },
    });

    const updateForm = (field, value) =>
        setForm((current) => ({ ...current, [field]: value }));

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleEdit = (coupon) => {
        setEditingId(coupon._id);
        setForm({
            code: coupon.code ?? "",
            type: coupon.type ?? "percentage",
            value: String(coupon.value ?? ""),
            expiresAt: dateInputValue(coupon.expiresAt),
            minimumOrderAmount:
                coupon.minimumOrderAmount == null
                    ? ""
                    : String(coupon.minimumOrderAmount),
            usageLimitPerUser:
                coupon.usageLimitPerUser == null
                    ? ""
                    : String(coupon.usageLimitPerUser),
            isActive: coupon.isActive ?? true,
        });
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const code = form.code.trim().toUpperCase();
        const value = Number(form.value);
        const minimumOrderAmount = form.minimumOrderAmount.trim();
        const usageLimitPerUser = form.usageLimitPerUser.trim();

        if (!code || !form.expiresAt || !Number.isFinite(value) || value <= 0) {
            toast.error(tx("Please complete all required coupon fields."));
            return;
        }

        if (form.type === "percentage" && value > 100) {
            toast.error(tx("Percentage coupons cannot exceed 100%."));
            return;
        }

        if (
            form.type === "fixed" &&
            Number(value.toFixed(3)) !== value
        ) {
            toast.error(tx("Fixed amounts can have up to 3 decimal places."));
            return;
        }

        if (
            minimumOrderAmount &&
            (!Number.isFinite(Number(minimumOrderAmount)) ||
                Number(minimumOrderAmount) < 0 ||
                Number(Number(minimumOrderAmount).toFixed(3)) !==
                    Number(minimumOrderAmount))
        ) {
            toast.error(
                tx("Minimum order amount must be a valid KWD amount."),
            );
            return;
        }

        if (
            usageLimitPerUser &&
            (!Number.isInteger(Number(usageLimitPerUser)) ||
                Number(usageLimitPerUser) < 1)
        ) {
            toast.error(tx("Usage limit must be a positive whole number."));
            return;
        }

        saveCoupon({
            id: editingId,
            payload: {
                code,
                type: form.type,
                value,
                expiresAt: form.expiresAt,
                minimumOrderAmount: minimumOrderAmount
                    ? Number(minimumOrderAmount)
                    : null,
                usageLimitPerUser: usageLimitPerUser
                    ? Number(usageLimitPerUser)
                    : null,
                isActive: form.isActive,
            },
        });
    };

    return (
        <>
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {tx("Coupons")}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {tx("Create and manage checkout discount coupons.")}
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-2xl border bg-background p-5 md:p-6"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            {editingId ? (
                                <Edit className="size-5" />
                            ) : (
                                <Plus className="size-5" />
                            )}
                        </div>
                        <div>
                            <h2 className="font-semibold">
                                {tx(editingId ? "Edit coupon" : "Create coupon")}
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {tx(
                                    "Coupon codes are case-insensitive at checkout.",
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <div className="space-y-2">
                            <Label htmlFor="coupon-code">{tx("Code")}</Label>
                            <Input
                                id="coupon-code"
                                value={form.code}
                                onChange={(event) =>
                                    updateForm(
                                        "code",
                                        event.target.value.toUpperCase(),
                                    )
                                }
                                placeholder="SWEET10"
                                minLength={3}
                                maxLength={32}
                                autoCapitalize="characters"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="coupon-type">{tx("Type")}</Label>
                            <select
                                id="coupon-type"
                                value={form.type}
                                onChange={(event) =>
                                    updateForm("type", event.target.value)
                                }
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="percentage">
                                    {tx("Percentage")}
                                </option>
                                <option value="fixed">
                                    {tx("Fixed amount")}
                                </option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="coupon-value">
                                {tx("Value")}
                                {form.type === "percentage" ? " (%)" : " (KWD)"}
                            </Label>
                            <Input
                                id="coupon-value"
                                type="number"
                                inputMode="decimal"
                                min={
                                    form.type === "percentage"
                                        ? "0.01"
                                        : "0.001"
                                }
                                max={form.type === "percentage" ? "100" : undefined}
                                step={form.type === "percentage" ? "0.01" : "0.001"}
                                value={form.value}
                                onChange={(event) =>
                                    updateForm("value", event.target.value)
                                }
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="coupon-expiry">
                                {tx("Expiry date")}
                            </Label>
                            <Input
                                id="coupon-expiry"
                                type="date"
                                value={form.expiresAt}
                                onChange={(event) =>
                                    updateForm("expiresAt", event.target.value)
                                }
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="coupon-minimum">
                                {tx("Minimum order amount (optional)")}
                            </Label>
                            <Input
                                id="coupon-minimum"
                                type="number"
                                inputMode="decimal"
                                min="0"
                                step="0.001"
                                value={form.minimumOrderAmount}
                                onChange={(event) =>
                                    updateForm(
                                        "minimumOrderAmount",
                                        event.target.value,
                                    )
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="coupon-usage-limit">
                                {tx("Uses per customer (optional)")}
                            </Label>
                            <Input
                                id="coupon-usage-limit"
                                type="number"
                                inputMode="numeric"
                                min="1"
                                step="1"
                                value={form.usageLimitPerUser}
                                onChange={(event) =>
                                    updateForm(
                                        "usageLimitPerUser",
                                        event.target.value,
                                    )
                                }
                            />
                            <p className="text-xs text-muted-foreground">
                                {tx("Leave blank for unlimited uses.")}
                            </p>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border px-4 py-3">
                            <div>
                                <Label htmlFor="coupon-active">
                                    {tx("Enabled")}
                                </Label>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {tx("Customers can use this coupon.")}
                                </p>
                            </div>
                            <Switch
                                id="coupon-active"
                                checked={form.isActive}
                                onCheckedChange={(checked) =>
                                    updateForm("isActive", checked)
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                        {editingId && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={resetForm}
                                disabled={isSaving}
                            >
                                {tx("Cancel")}
                            </Button>
                        )}
                        <Button
                            type="submit"
                            variant="asymmetric"
                            disabled={isSaving}
                        >
                            {isSaving && (
                                <Loader2 className="size-4 animate-spin" />
                            )}
                            {tx(
                                isSaving
                                    ? "Saving..."
                                    : editingId
                                      ? "Save changes"
                                      : "Create coupon",
                            )}
                        </Button>
                    </div>
                </form>

                <div className="overflow-hidden rounded-2xl border bg-card">
                    <div className="flex items-center gap-2 border-b px-5 py-4">
                        <TicketPercent className="size-5 text-primary" />
                        <h2 className="font-semibold">{tx("All coupons")}</h2>
                    </div>

                    {isLoading ? (
                        <div className="flex min-h-32 items-center justify-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="size-4 animate-spin" />
                            {tx("Loading coupons...")}
                        </div>
                    ) : isError ? (
                        <div className="space-y-3 p-8 text-center">
                            <p className="text-sm text-destructive">
                                {tx("Unable to load coupons.")}
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => refetch()}
                            >
                                {tx("Try again")}
                            </Button>
                        </div>
                    ) : coupons.length === 0 ? (
                        <p className="p-8 text-center text-sm text-muted-foreground">
                            {tx("No coupons created yet.")}
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] table-fixed text-sm">
                                <colgroup>
                                    <col className="w-[14%]" />
                                    <col className="w-[12%]" />
                                    <col className="w-[15%]" />
                                    <col className="w-[14%]" />
                                    <col className="w-[16%]" />
                                    <col className="w-[16%]" />
                                    <col className="w-[13%]" />
                                </colgroup>
                                <thead>
                                    <tr className="border-b text-muted-foreground">
                                        <th
                                            scope="col"
                                            className="px-5 py-3 text-start font-medium"
                                        >
                                            {tx("Code")}
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 text-start font-medium"
                                        >
                                            {tx("Discount")}
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 text-start font-medium"
                                        >
                                            {tx("Expiry date")}
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 text-start font-medium"
                                        >
                                            {tx("Minimum order")}
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 text-start font-medium"
                                        >
                                            {tx("Uses per customer")}
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 text-start font-medium"
                                        >
                                            {tx("Status")}
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-5 py-3 text-end font-medium"
                                        >
                                            {tx("Actions")}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {coupons.map((coupon) => (
                                        <tr
                                            key={coupon._id}
                                            className="border-b last:border-b-0"
                                        >
                                            <td className="whitespace-nowrap px-5 py-4 text-start align-middle font-bold tracking-wide">
                                                <span dir="ltr">{coupon.code}</span>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-start align-middle">
                                                {coupon.type === "percentage"
                                                    ? `${coupon.value}%`
                                                    : formatPrice(coupon.value)}
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-start align-middle">
                                                {dateInputValue(coupon.expiresAt)}
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-start align-middle">
                                                {coupon.minimumOrderAmount == null
                                                    ? "—"
                                                    : formatPrice(
                                                          coupon.minimumOrderAmount,
                                                      )}
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-start align-middle">
                                                {coupon.usageLimitPerUser == null
                                                      ? tx("Unlimited")
                                                      : coupon.usageLimitPerUser}
                                            </td>
                                            <td className="px-5 py-4 text-start align-middle">
                                                <div className="flex items-center gap-2">
                                                    <Switch
                                                        checked={Boolean(
                                                            coupon.isActive,
                                                        )}
                                                        disabled={
                                                            isUpdatingStatus
                                                        }
                                                        aria-label={`${tx(
                                                            coupon.isActive
                                                                ? "Disable"
                                                                : "Enable",
                                                        )} ${coupon.code}`}
                                                        onCheckedChange={(
                                                            isActive,
                                                        ) =>
                                                            updateCouponStatus({
                                                                coupon,
                                                                isActive,
                                                            })
                                                        }
                                                    />
                                                    <span
                                                        className={
                                                            coupon.isActive
                                                                ? "text-xs text-emerald-600"
                                                                : "text-xs text-muted-foreground"
                                                        }
                                                    >
                                                        {tx(
                                                            coupon.isActive
                                                                ? "Enabled"
                                                                : "Disabled",
                                                        )}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-end align-middle">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        aria-label={`${tx(
                                                            "Edit",
                                                        )} ${coupon.code}`}
                                                        onClick={() =>
                                                            handleEdit(coupon)
                                                        }
                                                    >
                                                        <Edit className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="icon"
                                                        disabled={isDeleting}
                                                        aria-label={`${tx(
                                                            "Delete",
                                                        )} ${coupon.code}`}
                                                        className="text-destructive"
                                                        onClick={() =>
                                                            setCouponToDelete(
                                                                coupon,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <AlertDialog
                open={Boolean(couponToDelete)}
                onOpenChange={(open) => {
                    if (!open && !isDeleting) {
                        setCouponToDelete(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {tx("Delete coupon?")}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {tx("Are you sure you want to delete")}{" "}
                            <span className="font-semibold text-foreground">
                                {couponToDelete?.code}
                            </span>
                            ? {tx("This action cannot be undone.")}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>
                            {tx("Cancel")}
                        </AlertDialogCancel>
                        <AlertDialogAction
                            disabled={isDeleting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={(event) => {
                                event.preventDefault();
                                if (couponToDelete) {
                                    deleteCoupon(couponToDelete._id);
                                }
                            }}
                        >
                            {tx(isDeleting ? "Deleting..." : "Delete")}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
