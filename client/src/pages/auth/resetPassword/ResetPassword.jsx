import { zodResolver } from "@hookform/resolvers/zod";
import {
    ArrowLeft,
    ArrowUpRight,
    Eye,
    EyeOff,
    KeyRound,
    Languages,
    LockKeyhole,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageTitle } from "@/components/shared/PageTitle";
import { useLanguage } from "@/context/LanguageContext";
import usePut from "@/hooks/usePut";
import useAuth from "@/hooks/useAuth";

const PasswordToggle = ({ show, onToggle, disabled, showLabel, hideLabel }) => (
    <button
        type="button"
        disabled={disabled}
        onClick={onToggle}
        className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
        aria-label={show ? hideLabel : showLabel}
    >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
);

const ResetPassword = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { token } = useParams();
    const navigate = useNavigate();
    const { refreshUser } = useAuth();
    const { toggleLanguage, t } = useLanguage();
    const rp = t.resetPassword;

    const resetPasswordSchema = useMemo(
        () =>
            z
                .object({
                    password: z
                        .string()
                        .min(8, rp.passwordMin)
                        .max(100, rp.passwordMax),
                    confirmPassword: z.string().min(1, rp.confirmRequired),
                })
                .refine((data) => data.password === data.confirmPassword, {
                    message: rp.mismatch,
                    path: ["confirmPassword"],
                }),
        [rp],
    );

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });

    // Backend route: PUT /password/reset/:token
    const {
        mutate: resetPassword,
        isPending,
        error,
    } = usePut({
        url: `/password/reset/${token}`,
    });

    const handleReset = (formData) => {
        resetPassword(formData, {
            onSuccess: async () => {
                // Backend logs the user in after a successful reset
                await refreshUser();
                navigate("/", { replace: true });
            },
        });
    };

    return (
        <>
            <PageTitle title={rp.pageTitle} />
            <main className="min-h-screen bg-background">
                <div className="fixed end-4 top-4 z-50">
                    <Button
                        type="button"
                        variant="outline-asymmetric"
                        onClick={toggleLanguage}
                        className="gap-2 bg-card px-3 text-foreground shadow-sm"
                    >
                        <Languages className="h-4 w-4" />
                        <span>{rp.language}</span>
                    </Button>
                </div>

                <div className="flex min-h-screen items-center justify-center px-5 py-12">
                    <section className="w-full max-w-md">
                        <div className="mb-8">
                            <div className="mb-6 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                                <KeyRound className="size-6" />
                            </div>

                            <p className="mb-2 text-sm font-semibold text-primary">
                                {rp.eyebrow}
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-foreground">
                                {rp.title}
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                {rp.text}
                            </p>
                        </div>

                        <form
                            className="space-y-5"
                            onSubmit={handleSubmit(handleReset)}
                            noValidate
                        >
                            <div className="space-y-2">
                                <label
                                    htmlFor="password"
                                    className="text-sm font-medium text-foreground"
                                >
                                    {rp.passwordLabel}
                                </label>

                                <div className="relative">
                                    <LockKeyhole className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                    <Input
                                        id="password"
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        placeholder={rp.passwordPlaceholder}
                                        autoComplete="new-password"
                                        disabled={isPending}
                                        className="h-11 px-10"
                                        {...register("password")}
                                    />

                                    <PasswordToggle
                                        show={showPassword}
                                        disabled={isPending}
                                        onToggle={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        showLabel={rp.showPassword}
                                        hideLabel={rp.hidePassword}
                                    />
                                </div>

                                {errors.password && (
                                    <p className="text-sm text-destructive">
                                        {errors.password.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="confirmPassword"
                                    className="text-sm font-medium text-foreground"
                                >
                                    {rp.confirmLabel}
                                </label>

                                <div className="relative">
                                    <LockKeyhole className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                    <Input
                                        id="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder={rp.confirmPlaceholder}
                                        autoComplete="new-password"
                                        disabled={isPending}
                                        className="h-11 px-10"
                                        {...register("confirmPassword")}
                                    />

                                    <PasswordToggle
                                        show={showConfirmPassword}
                                        disabled={isPending}
                                        onToggle={() =>
                                            setShowConfirmPassword(
                                                (prev) => !prev,
                                            )
                                        }
                                        showLabel={rp.showPassword}
                                        hideLabel={rp.hidePassword}
                                    />
                                </div>

                                {errors.confirmPassword && (
                                    <p className="text-sm text-destructive">
                                        {errors.confirmPassword.message}
                                    </p>
                                )}
                            </div>

                            {error && (
                                <p className="text-sm text-destructive">
                                    {error?.response?.data?.message ||
                                        rp.error}
                                </p>
                            )}

                            <Button
                                type="submit"
                                variant="asymmetric"
                                size="lg"
                                disabled={isPending}
                                className="group/button h-auto w-full gap-2 px-6 py-2 text-sm font-semibold"
                            >
                                {isPending ? rp.resetting : rp.reset}

                                {!isPending && (
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform duration-300 group-hover/button:rotate-45">
                                        <ArrowUpRight className="size-3.5" />
                                    </span>
                                )}
                            </Button>
                        </form>

                        <div className="mt-7 flex justify-center">
                            <Link
                                to="/forgot-password"
                                className="group flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
                                {rp.requestNew}
                            </Link>
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
};

export default ResetPassword;