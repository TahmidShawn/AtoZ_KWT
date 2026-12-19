import { ArrowUp, Mail } from "lucide-react";
import { Link } from "react-router";

import { useLanguage } from "@/context/LanguageContext";
import cwtLogo from "@/assets/cwt-logo.jpg";
import knetLogo from "@/assets/payments/knet.svg";
import visaLogo from "@/assets/payments/visa.svg";
import mastercardLogo from "@/assets/payments/mastercard.svg";
import { CONTACT_EMAIL, WHATSAPP_LINK } from "@/config/contact";

const FACEBOOK_LINK = "https://www.facebook.com/crowncakeandbakery";
const INSTAGRAM_LINK = "https://www.instagram.com/crown.cakes_bakery";

const PAYMENT_METHODS = [
    { label: "KNET", src: knetLogo },
    { label: "Visa", src: visaLogo },
    { label: "Mastercard", src: mastercardLogo },
];

const WhatsAppIcon = () => (
    <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-4"
        aria-hidden="true"
    >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.58 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
);

const FacebookIcon = () => (
    <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-4"
        aria-hidden="true"
    >
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
);

const InstagramIcon = () => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
    >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
);

const Footer = () => {
    const { language } = useLanguage();

    const isArabic = language === "ar";

    const shopLinks = [
        { to: "/", labelEn: "Home", labelAr: "الرئيسية" },
        { to: "/order-tracking", labelEn: "Track order", labelAr: "تتبع الطلب" },
        { to: "/cart", labelEn: "My cart", labelAr: "سلة التسوق" },
    ];

    const accountLinks = [
        { to: "/auth/login", labelEn: "Login", labelAr: "تسجيل الدخول" },
        { to: "/auth/register", labelEn: "Register", labelAr: "حساب جديد" },
        { to: "/dashboard/orders", labelEn: "My orders", labelAr: "طلباتي" },
    ];

    const contactIcons = [
        {
            label: "WhatsApp",
            href: WHATSAPP_LINK,
            external: true,
            icon: <WhatsAppIcon />,
        },
        {
            label: "Email",
            href: `mailto:${CONTACT_EMAIL}`,
            external: false,
            icon: <Mail className="size-4" />,
        },
        {
            label: "Facebook",
            href: FACEBOOK_LINK,
            external: true,
            icon: <FacebookIcon />,
        },
        {
            label: "Instagram",
            href: INSTAGRAM_LINK,
            external: true,
            icon: <InstagramIcon />,
        },
    ];

    const linkClass =
        "inline-flex text-sm text-muted-foreground transition-colors hover:text-primary";

    const headingClass =
        "text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground";

    return (
        <footer className="border-t border-border bg-secondary/30 text-foreground">
                    <div className="wrapper">
                        <div className="grid gap-10 border-b border-border py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.75fr_0.85fr_1fr] lg:gap-8 lg:py-14">
                            <div>
                                <Link to="/" className="inline-flex items-center gap-3">
                                    <img
                                        src={cwtLogo}
                                        alt="AtoZ KWT logo"
                                        className="size-12 object-cover"
                                    />

                                    <span className="leading-tight">
                                        <span className="block text-lg font-bold tracking-tight">
                                            AtoZ KWT
                                        </span>
                                        <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                                            {isArabic
                                                ? "حلويات الكويت"
                                                : "Kuwait Sweets"}
                                        </span>
                                    </span>
                                </Link>

                                <p className="mt-5 max-w-xs text-sm leading-6 text-muted-foreground">
                                    {isArabic
                                        ? "كعكات مصنوعة بعناية لكل لحظة مميزة. اكتشف نكهاتك المفضلة واستمتع بتوصيل موثوق في الكويت."
                                        : "Beautifully crafted cakes for every special moment. Discover your favourite flavours with reliable delivery across Kuwait."}
                                </p>
                            </div>

                            <nav>
                                <h3 className={headingClass}>
                                    {isArabic ? "تسوق" : "Shop"}
                                </h3>

                                <ul className="mt-5 space-y-3">
                                    {shopLinks.map((link) => (
                                        <li key={link.labelEn}>
                                            <Link to={link.to} className={linkClass}>
                                                {isArabic
                                                    ? link.labelAr
                                                    : link.labelEn}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </nav>

                            <nav>
                                <h3 className={headingClass}>
                                    {isArabic ? "حسابي" : "My account"}
                                </h3>

                                <ul className="mt-5 space-y-3">
                                    {accountLinks.map((link) => (
                                        <li key={link.labelEn}>
                                            <Link to={link.to} className={linkClass}>
                                                {isArabic
                                                    ? link.labelAr
                                                    : link.labelEn}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </nav>

                            <div>
                                <h3 className={headingClass}>
                                    {isArabic ? "تواصل معنا" : "Get in touch"}
                                </h3>

                                <div className="mt-5 flex items-center gap-2">
                                    {contactIcons.map((item) => (
                                        <a
                                            key={item.label}
                                            href={item.href}
                                            {...(item.external
                                                ? {
                                                      target: "_blank",
                                                      rel: "noopener noreferrer",
                                                  }
                                                : {})}
                                            aria-label={item.label}
                                            title={item.label}
                                            className="flex size-10 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                                        >
                                            {item.icon}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-3 border-b border-border py-5 sm:flex-row sm:justify-between">
                            <p className="text-xs font-medium text-muted-foreground">
                                {isArabic ? "طرق الدفع المقبولة" : "We accept"}
                            </p>

                            <ul className="flex flex-wrap items-center justify-center gap-2">
                                {PAYMENT_METHODS.map((method) => (
                                    <li
                                        key={method.label}
                                        className="flex h-8 items-center border border-border bg-card px-2"
                                    >
                                        <img
                                            src={method.src}
                                            alt={method.label}
                                            title={method.label}
                                            className="h-5 w-auto"
                                        />
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex flex-col gap-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                            <p>
                                © {new Date().getFullYear()} AtoZ KWT.{" "}
                                {isArabic
                                    ? "جميع الحقوق محفوظة."
                                    : "All rights reserved."}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                                <Link
                                    to="/privacy"
                                    className="transition-colors hover:text-primary"
                                >
                                    {isArabic ? "سياسة الخصوصية" : "Privacy Policy"}
                                </Link>

                                <Link
                                    to="/terms"
                                    className="transition-colors hover:text-primary"
                                >
                                    {isArabic ? "الشروط والأحكام" : "Terms"}
                                </Link>

                                <Link
                                    to="/order-tracking"
                                    className="border border-border px-3 py-2 transition-colors hover:border-primary/40 hover:text-primary"
                                >
                                    {isArabic ? "تتبع الطلب" : "Track order"}
                                </Link>

                                <button
                                    type="button"
                                    onClick={() =>
                                        window.scrollTo({
                                            top: 0,
                                            behavior: "smooth",
                                        })
                                    }
                                    aria-label={
                                        isArabic ? "العودة للأعلى" : "Back to top"
                                    }
                                    title={isArabic ? "العودة للأعلى" : "Back to top"}
                                    className="flex size-9 cursor-pointer items-center justify-center border border-border transition-colors hover:border-primary/40 hover:text-primary"
                                >
                                    <ArrowUp className="size-4" />
                                </button>
                            </div>
                        </div>
                    </div>
        </footer>
    );
};

export default Footer;