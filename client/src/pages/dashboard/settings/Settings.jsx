import { zodResolver } from "@hookform/resolvers/zod";
import {
    Bell,
    Eye,
    EyeOff,
    Loader2,
    Lock,
    LockKeyhole,
    Settings as SettingsIcon,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import useAuth from "@/hooks/useAuth";
import usePut from "@/hooks/usePut";

const updatePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Please enter your current password."),
        newPassword: z
            .string()
            .min(8, "Password must be at least 8 characters long.")
            .max(100, "Password cannot exceed 100 characters."),
        confirmPassword: z.string().min(1, "Please confirm your new password."),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
        message: "New password must be different from the current one.",
        path: ["newPassword"],
    });

const Settings = () => {
    const [notifications, setNotifications] = useState(true);
    const [orderUpdates, setOrderUpdates] = useState(true);
    const [promotions, setPromotions] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

    const { user } = useAuth();

    // Google accounts have no local password
    const isGoogleAccount = user?.authProvider === "google";

    return (
        <div className="p-5 sm:p-7 lg:p-9">
            <div className="mb-8">
                <p className="mb-2 text-sm font-semibold text-primary">
                    Account
                </p>

                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    Settings
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                    Manage your account preferences and notification settings.
                </p>
            </div>

            <div className="max-w-2xl space-y-5">
                <Card className="rounded-2xl border bg-background shadow-none">
                    <CardContent className="p-0">
                        <div className="flex items-center justify-between gap-5 p-5 sm:p-6">
                            <div className="flex items-start gap-4">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <Bell className="size-5" />
                                </div>

                                <div>
                                    <h2 className="font-semibold">
                                        Notifications
                                    </h2>

                                    <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                        Receive important updates about your
                                        account and orders.
                                    </p>
                                </div>
                            </div>

                            <Switch
                                checked={notifications}
                                onCheckedChange={setNotifications}
                            />
                        </div>

                        <Separator />

                        <div className="flex items-center justify-between gap-5 p-5 sm:p-6">
                            <div>
                                <h3 className="text-sm font-medium">
                                    Order updates
                                </h3>

                                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                    Get notified when your order status changes.
                                </p>
                            </div>

                            <Switch
                                checked={orderUpdates}
                                onCheckedChange={setOrderUpdates}
                                disabled={!notifications}
                            />
                        </div>

                        <Separator />

                        <div className="flex items-center justify-between gap-5 p-5 sm:p-6">
                            <div>
                                <h3 className="text-sm font-medium">
                                    Offers and promotions
                                </h3>

                                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                    Receive updates about new cakes and special
                                    offers.
                                </p>
                            </div>

                            <Switch
                                checked={promotions}
                                onCheckedChange={setPromotions}
                                disabled={!notifications}
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border bg-background shadow-none">
                    <CardContent className="p-5 sm:p-6">
                        <div className="flex items-start gap-4">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Lock className="size-5" />
                            </div>

                            <div>
                                <h2 className="font-semibold">Security</h2>

                                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                    Keep your AtoZ KWT account secure.
                                </p>
                            </div>
                        </div>

                        <Separator className="my-5" />

                        {isGoogleAccount ? (
                            <div>
                                <p className="text-sm font-medium">
                                    Password
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    You signed in with Google, so there is no
                                    password to change.
                                </p>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setIsPasswordModalOpen(true)}
                                className="flex w-full items-center justify-between gap-4 text-left"
                            >
                                <div>
                                    <p className="text-sm font-medium">
                                        Change password
                                    </p>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Update your account password.
                                    </p>
                                </div>

                                <span className="shrink-0 text-sm font-semibold text-primary">
                                    Change
                                </span>
                            </button>
                        )}
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border bg-background shadow-none">
                    <CardContent className="p-5 sm:p-6">
                        <div className="flex items-start gap-4">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <SettingsIcon className="size-5" />
                            </div>

                            <div>
                                <h2 className="font-semibold">
                                    Account preferences
                                </h2>

                                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                    Manage your general account preferences.
                                </p>
                            </div>
                        </div>

                        <Separator className="my-5" />

                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-sm font-medium">
                                    Language
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Choose your preferred language.
                                </p>
                            </div>

                            <span className="text-sm font-medium">
                                English
                            </span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <ChangePasswordModal
                open={isPasswordModalOpen}
                onOpenChange={setIsPasswordModalOpen}
            />
        </div>
    );
};

const PasswordField = ({
    id,
    label,
    placeholder,
    autoComplete,
    disabled,
    error,
    registration,
}) => {
    const [show, setShow] = useState(false);

    return (
        <div className="space-y-2">
            <label htmlFor={id} className="text-sm font-medium text-foreground">
                {label}
            </label>

            <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                    id={id}
                    type={show ? "text" : "password"}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    disabled={disabled}
                    className="h-11 px-10"
                    {...registration}
                />

                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setShow((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                    aria-label={show ? "Hide password" : "Show password"}
                >
                    {show ? (
                        <EyeOff className="size-4" />
                    ) : (
                        <Eye className="size-4" />
                    )}
                </button>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
};

const ChangePasswordModal = ({ open, onOpenChange }) => {
    const { refreshUser } = useAuth();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(updatePasswordSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
    });

    // Backend route: PUT /password/update
    const {
        mutate: updatePassword,
        isPending,
        error,
        reset: resetMutation,
    } = usePut({
        url: "/password/update",
    });

    const handleOpenChange = (nextOpen) => {
        // Don't let the dialog close while the request is running
        if (isPending) return;

        if (!nextOpen) {
            reset();
            resetMutation();
        }

        onOpenChange(nextOpen);
    };

    const handleUpdate = (formData) => {
        updatePassword(formData, {
            onSuccess: async () => {
                // Backend issues fresh auth cookies after a password change
                await refreshUser();

                toast.success("Password updated successfully");

                reset();
                resetMutation();
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] !max-w-md overflow-y-auto p-5 md:p-6">
                <DialogHeader className="text-left">
                    <DialogTitle className="text-lg md:text-xl">
                        Change password
                    </DialogTitle>

                    <DialogDescription className="text-xs md:text-sm">
                        Enter your current password and choose a new one.
                    </DialogDescription>
                </DialogHeader>

                <form
                    className="mt-1 space-y-4"
                    onSubmit={handleSubmit(handleUpdate)}
                    noValidate
                >
                    <PasswordField
                        id="currentPassword"
                        label="Current password"
                        placeholder="Enter current password"
                        autoComplete="current-password"
                        disabled={isPending}
                        error={errors.currentPassword?.message}
                        registration={register("currentPassword")}
                    />

                    <PasswordField
                        id="newPassword"
                        label="New password"
                        placeholder="Enter new password"
                        autoComplete="new-password"
                        disabled={isPending}
                        error={errors.newPassword?.message}
                        registration={register("newPassword")}
                    />

                    <PasswordField
                        id="confirmPassword"
                        label="Confirm new password"
                        placeholder="Confirm new password"
                        autoComplete="new-password"
                        disabled={isPending}
                        error={errors.confirmPassword?.message}
                        registration={register("confirmPassword")}
                    />

                    {error && (
                        <p className="text-sm text-destructive">
                            {error?.response?.data?.message ||
                                "Unable to update your password. Please try again."}
                        </p>
                    )}

                    <div className="flex gap-2 pt-1 md:justify-end">
                        <Button
                            type="button"
                            variant="outline-asymmetric"
                            className="flex-1 md:flex-none"
                            disabled={isPending}
                            onClick={() => handleOpenChange(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            variant="asymmetric"
                            className="flex-1 gap-2 md:flex-none"
                            disabled={isPending}
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                "Update password"
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default Settings;