import { zodResolver } from "@hookform/resolvers/zod";
import {
    ArrowLeft,
    ArrowUpRight,
    Eye,
    EyeOff,
    KeyRound,
    Languages,
    LockKeyhole,
    Mail,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageTitle } from "@/components/shared/PageTitle";
import { useLanguage } from "@/context/LanguageContext";
import useAuth from "@/hooks/useAuth";
import usePost from "@/hooks/usePost";
import getRoleHome from "@/utils/roleHome";
import useFormTracking from "@/hooks/useFormTracking";

const ArrowBadge = () => (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform duration-300 group-hover/button:rotate-45">
        <ArrowUpRight className="size-3.5" />
    </span>
);

const BackButton = ({ onClick, disabled, label }) => (
    <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="mx-auto flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
    >
        <ArrowLeft className="size-3.5" />
        {label}
    </button>
);

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [step, setStep] = useState("email"); // "email" | "password" | "otp"
    const [pendingEmail, setPendingEmail] = useState("");
    const [isCodeResent, setIsCodeResent] = useState(false);

    useFormTracking();

    const navigate = useNavigate();
    const location = useLocation();
    const { refreshUser } = useAuth();
    const { language, toggleLanguage, t } = useLanguage();
    const a = t.auth;

    const loginSchema = useMemo(
        () =>
            z.object({
                email: z.string().trim().email(a.email.invalid),
                password: z.string().min(8, a.password.min),
            }),
        [a],
    );

    const otpSchema = useMemo(
        () =>
            z.object({
                code: z.string().trim().regex(/^\d{6}$/, a.otp.invalid),
            }),
        [a],
    );

    const loginResolver = useMemo(() => zodResolver(loginSchema), [loginSchema]);
    const otpResolver = useMemo(() => zodResolver(otpSchema), [otpSchema]);

    const content = {
        email: a.email,
        password: a.password,
        otp: a.otp,
    }[step];

    const returnTo = location.state?.from
        ? location.state.from.pathname + (location.state.from.search || "")
        : null;

    const redirectAfterLogin = (role) => {
        if (returnTo && !returnTo.startsWith("/auth")) {
            navigate(returnTo, { replace: true });
            return;
        }

        navigate(getRoleHome(role), { replace: true });
    };

    const {
        register,
        handleSubmit,
        trigger,
        getValues,
        resetField,
        formState: { errors },
    } = useForm({
        resolver: loginResolver,
        defaultValues: { email: "", password: "" },
    });

    const {
        register: registerOtp,
        handleSubmit: handleOtpSubmit,
        reset: resetOtp,
        formState: { errors: otpErrors },
    } = useForm({
        resolver: otpResolver,
        defaultValues: { code: "" },
    });

    const {
        mutate: loginUser,
        isPending: isLoggingIn,
        error: loginError,
        reset: resetLoginMutation,
    } = usePost({ url: "/auth/login" });

    const {
        mutate: verifyEmail,
        isPending: isVerifying,
        error: verifyError,
        reset: resetVerifyMutation,
    } = usePost({ url: "/auth/verify-email" });

    const { mutate: resendCode, isPending: isResending } = usePost({
        url: "/auth/resend-verification",
    });

    const isPending = isLoggingIn || isVerifying;

    /* Step 1 -> 2: validate the email only, no server call. */
    const handleEmailNext = async (event) => {
        event.preventDefault();

        const isValid = await trigger("email");

        if (!isValid) return;

        setPendingEmail(getValues("email").trim().toLowerCase());
        setStep("password");
    };

    /* Step 2: login, or signup that needs an OTP. */
    const handleLogin = (formData) => {
        loginUser(
            { ...formData, email: pendingEmail },
            {
                onSuccess: async (res) => {
                    // Works whether usePost returns the axios response or the body.
                    const payload = res?.data ?? res;

                    if (payload?.requiresVerification) {
                        setStep("otp");
                        return;
                    }

                    window.dataLayer = window.dataLayer || [];
                    window.dataLayer.push({ event: "login" });

                    const currentUser = await refreshUser();

                    redirectAfterLogin(currentUser?.role);
                },
            },
        );
    };

    /* Step 3: verify the OTP. */
    const handleVerify = ({ code }) => {
        verifyEmail(
            { email: pendingEmail, code },
            {
                onSuccess: async () => {
                    window.dataLayer = window.dataLayer || [];
                    window.dataLayer.push({ event: "sign_up" });

                    const currentUser = await refreshUser();

                    redirectAfterLogin(currentUser?.role);
                },
            },
        );
    };

    const handleResend = () => {
        setIsCodeResent(false);

        resendCode(
            { email: pendingEmail },
            {
                onSuccess: () => {
                    setIsCodeResent(true);
                },
            },
        );
    };

    const goBackToEmail = () => {
        resetField("password");
        resetLoginMutation?.();
        setShowPassword(false);
        setStep("email");
    };

    const goBackToPassword = () => {
        resetOtp();
        resetVerifyMutation?.();
        setIsCodeResent(false);
        setStep("password");
    };

    return (
        <>
            <PageTitle title={a.pageTitle} />
            <main className="min-h-screen bg-background">
                <div className="fixed end-4 top-4 z-50">
                    <Button
                        type="button"
                        variant="outline-asymmetric"
                        onClick={toggleLanguage}
                        className="gap-2 bg-card px-3 text-foreground shadow-sm"
                    >
                        <Languages className="h-4 w-4" />
                        <span>{a.language}</span>
                    </Button>
                </div>

                <div className="flex min-h-screen">
                    <section className="flex min-h-screen w-full items-center justify-center px-5 py-10 md:w-1/2 md:px-4 lg:px-6">
                        <div className="w-full max-w-lg">
                            <div className="mb-8 md:hidden">
                                <Button
                                    asChild
                                    variant="outline-asymmetric"
                                    size="lg"
                                    className="group/button gap-2 px-6 py-2 text-sm font-semibold"
                                >
                                    <Link
                                        to="/"
                                        className="flex items-center gap-2"
                                    >
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover/button:-rotate-45">
                                            <ArrowLeft className="size-3.5" />
                                        </span>
                                        {a.home}
                                    </Link>
                                </Button>
                            </div>

                            <div className="mb-7">
                                <p className="mb-2 text-sm font-semibold text-primary">
                                    {content.eyebrow}
                                </p>

                                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                                    {content.title}
                                </h1>

                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    {content.text}
                                </p>
                            </div>

                            {/* ---------- Step 1: Email ---------- */}
                            {step === "email" && (
                                <form
                                    className="space-y-5"
                                    onSubmit={handleEmailNext}
                                    noValidate
                                >
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="email"
                                            className="text-sm font-medium text-foreground"
                                        >
                                            {a.email.label}
                                        </label>

                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder={a.email.placeholder}
                                                autoComplete="email"
                                                autoFocus
                                                className="h-11 ps-10"
                                                {...register("email")}
                                            />
                                        </div>

                                        {errors.email && (
                                            <p className="text-sm text-destructive">
                                                {errors.email.message}
                                            </p>
                                        )}
                                    </div>

                                    <Button
                                        type="submit"
                                        variant="asymmetric"
                                        size="lg"
                                        className="group/button h-auto w-full gap-2 px-6 py-2 text-sm font-semibold"
                                    >
                                        {a.next}
                                        <ArrowBadge />
                                    </Button>
                                </form>
                            )}

                            {/* ---------- Step 2: Password ---------- */}
                            {step === "password" && (
                                <form
                                    className="space-y-5"
                                    onSubmit={handleSubmit(handleLogin)}
                                    noValidate
                                >
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label
                                                htmlFor="password"
                                                className="text-sm font-medium text-foreground"
                                            >
                                                {a.password.label}
                                            </label>

                                            <Link
                                                to="/forgot-password"
                                                className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
                                            >
                                                {a.password.forgot}
                                            </Link>
                                        </div>

                                        <div className="relative">
                                            <LockKeyhole className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                            <Input
                                                id="password"
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                placeholder={
                                                    a.password.placeholder
                                                }
                                                autoComplete="current-password"
                                                autoFocus
                                                disabled={isPending}
                                                className="h-11 px-10"
                                                {...register("password")}
                                            />

                                            <button
                                                type="button"
                                                disabled={isPending}
                                                onClick={() =>
                                                    setShowPassword(
                                                        (prev) => !prev,
                                                    )
                                                }
                                                className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                                                aria-label={
                                                    showPassword
                                                        ? a.password.hide
                                                        : a.password.show
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="size-4" />
                                                ) : (
                                                    <Eye className="size-4" />
                                                )}
                                            </button>
                                        </div>

                                        {errors.password && (
                                            <p className="text-sm text-destructive">
                                                {errors.password.message}
                                            </p>
                                        )}
                                    </div>

                                    {loginError && (
                                        <p className="text-sm text-destructive">
                                            {loginError?.response?.data
                                                ?.message || a.loginError}
                                        </p>
                                    )}

                                    <Button
                                        type="submit"
                                        variant="asymmetric"
                                        size="lg"
                                        disabled={isPending}
                                        className="group/button h-auto w-full gap-2 px-6 py-2 text-sm font-semibold"
                                    >
                                        {isLoggingIn ? a.pleaseWait : a.continue}

                                        {!isLoggingIn && <ArrowBadge />}
                                    </Button>

                                    <BackButton
                                        onClick={goBackToEmail}
                                        disabled={isPending}
                                        label={a.back}
                                    />
                                </form>
                            )}

                            {/* ---------- Step 3: OTP / Verification ---------- */}
                            {step === "otp" && (
                                <form
                                    className="space-y-5"
                                    onSubmit={handleOtpSubmit(handleVerify)}
                                    noValidate
                                >
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="code"
                                            className="text-sm font-medium text-foreground"
                                        >
                                            {a.otp.label}
                                        </label>

                                        <div className="relative">
                                            <KeyRound className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                            <Input
                                                id="code"
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="one-time-code"
                                                maxLength={6}
                                                placeholder="123456"
                                                autoFocus
                                                disabled={isPending}
                                                dir="ltr"
                                                className="h-11 ps-10 tracking-[0.4em]"
                                                {...registerOtp("code")}
                                            />
                                        </div>

                                        {otpErrors.code && (
                                            <p className="text-sm text-destructive">
                                                {otpErrors.code.message}
                                            </p>
                                        )}
                                    </div>

                                    {verifyError && (
                                        <p className="text-sm text-destructive">
                                            {verifyError?.response?.data
                                                ?.message || a.verifyError}
                                        </p>
                                    )}

                                    {isCodeResent && (
                                        <p className="text-sm text-muted-foreground">
                                            {a.otp.resent}
                                        </p>
                                    )}

                                    <Button
                                        type="submit"
                                        variant="asymmetric"
                                        size="lg"
                                        disabled={isPending}
                                        className="group/button h-auto w-full gap-2 px-6 py-2 text-sm font-semibold"
                                    >
                                        {isVerifying ? a.otp.verifying : a.otp.verify}

                                        {!isVerifying && <ArrowBadge />}
                                    </Button>

                                    <div className="flex items-center justify-between text-sm">
                                        <BackButton
                                            onClick={goBackToPassword}
                                            disabled={isPending}
                                            label={a.back}
                                        />

                                        <button
                                            type="button"
                                            disabled={isPending || isResending}
                                            onClick={handleResend}
                                            className="mx-auto font-semibold text-primary hover:underline disabled:opacity-50"
                                        >
                                            {isResending
                                                ? a.otp.sending
                                                : a.otp.resend}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </section>

                    <section className="relative hidden min-h-screen w-1/2 overflow-hidden md:block">
                        <img
                            src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1600&auto=format&fit=crop&q=90"
                            alt={a.cakeAlt}
                            className="absolute inset-0 h-full w-full object-cover"
                        />

                        <div className="absolute inset-0 bg-black/10" />

                        <div className="absolute start-6 top-6 z-10">
                            <Button
                                asChild
                                variant="outline-asymmetric"
                                size="lg"
                                className="group/button gap-2 border-white/70 bg-white/90 px-6 py-2 text-sm font-semibold text-foreground shadow-lg backdrop-blur-sm hover:bg-white"
                            >
                                <Link
                                    to="/"
                                    className="flex items-center gap-2"
                                >
                                    {a.home}
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover/button:-rotate-45">
                                        <ArrowLeft className="size-3.5" />
                                    </span>
                                </Link>
                            </Button>
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
};

export default Login;