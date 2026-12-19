import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowUpRight, Languages, Mail, MailCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageTitle } from "@/components/shared/PageTitle";
import { useLanguage } from "@/context/LanguageContext";
import usePost from "@/hooks/usePost";

const ForgotPassword = () => {
    const [isSent, setIsSent] = useState(false);
    const [serverMessage, setServerMessage] = useState("");
    const { toggleLanguage, t } = useLanguage();
    const fp = t.forgotPassword;

    const forgotPasswordSchema = useMemo(
        () =>
            z.object({
                email: z.string().trim().email(fp.emailInvalid),
            }),
        [fp],
    );

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    });

    const {
        mutate: forgotPassword,
        isPending,
        error,
    } = usePost({
        url: "/password/forgot",
    });

    const handleForgotPassword = (formData) => {
        setIsSent(false);
        setServerMessage("");

        forgotPassword(formData, {
            onSuccess: (data) => {
                setServerMessage(data?.message || "");
                setIsSent(true);
            },
        });
    };

    const sentMessage = serverMessage || fp.successDefault;

    return (
        <>
            <PageTitle title={fp.pageTitle} />
            <main className="min-h-screen bg-background">
                <div className="fixed end-4 top-4 z-50">
                    <Button
                        type="button"
                        variant="outline-asymmetric"
                        onClick={toggleLanguage}
                        className="gap-2 bg-card px-3 text-foreground shadow-sm"
                    >
                        <Languages className="h-4 w-4" />
                        <span>{fp.language}</span>
                    </Button>
                </div>

                <div className="flex min-h-screen items-center justify-center px-5 py-12">
                    <section className="w-full max-w-md">
                        <div className="mb-8">
                            <div className="mb-6 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                                <MailCheck className="size-6" />
                            </div>

                            <p className="mb-2 text-sm font-semibold text-primary">
                                {fp.eyebrow}
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-foreground">
                                {fp.title}
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                {fp.text}
                            </p>
                        </div>

                        {isSent ? (
                            <div className="space-y-5">
                                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6 text-foreground">
                                    {sentMessage}
                                </div>

                                <p className="text-sm text-muted-foreground">
                                    {fp.checkInbox}
                                </p>
                            </div>
                        ) : (
                            <form
                                className="space-y-5"
                                onSubmit={handleSubmit(handleForgotPassword)}
                                noValidate
                            >
                                <div className="space-y-2">
                                    <label
                                        htmlFor="email"
                                        className="text-sm font-medium text-foreground"
                                    >
                                        {fp.emailLabel}
                                    </label>

                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder={fp.emailPlaceholder}
                                            autoComplete="email"
                                            disabled={isPending}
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

                                {error && (
                                    <p className="text-sm text-destructive">
                                        {error?.response?.data?.message ||
                                            fp.error}
                                    </p>
                                )}

                                <Button
                                    type="submit"
                                    variant="asymmetric"
                                    size="lg"
                                    disabled={isPending}
                                    className="group/button h-auto w-full gap-2 px-6 py-2 text-sm font-semibold"
                                >
                                    {isPending ? fp.sending : fp.send}

                                    {!isPending && (
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform duration-300 group-hover/button:rotate-45">
                                            <ArrowUpRight className="size-3.5" />
                                        </span>
                                    )}
                                </Button>
                            </form>
                        )}

                        <div className="mt-7 flex justify-center">
                            <Link
                                to="/auth/login"
                                className="group flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
                                {fp.backToLogin}
                            </Link>
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
};

export default ForgotPassword;