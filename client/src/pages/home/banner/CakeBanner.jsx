import { ArrowUpRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router";

import cakeImage from "@/assets/pnga2z.png";
import HomeDecorativeBackground from "@/components/shared/HomeDecorativeBackground";
import { useLanguage } from "@/context/LanguageContext";
import useGet from "@/hooks/useGet";

const CakeBanner = () => {
    const { language, t } = useLanguage();
    const shouldReduceMotion = useReducedMotion();

    const enterFrom = (x = 0, delay = 0) => ({
        initial: shouldReduceMotion
            ? false
            : { opacity: 0, x, y: x === 0 ? 20 : 0 },
        animate: { opacity: 1, x: 0, y: 0 },
        transition: shouldReduceMotion
            ? { duration: 0 }
            : { duration: 0.75, ease: [0.22, 1, 0.36, 1], delay },
    });

    const { data: categoriesResponse } = useGet({
        url: "/categories",
        queryKey: ["categories"],
        retry: false,
    });

    const firstCategory = categoriesResponse?.data?.[0];
    const firstCategoryPath = firstCategory?.slug
        ? `/category/${firstCategory.slug}`
        : "/search";

    return (
        <section
            aria-labelledby="home-hero-title"
            className="relative isolate overflow-hidden bg-background"
        >
            <HomeDecorativeBackground />

            <div className="wrapper relative grid w-full items-center gap-3 py-8 pt-[104px] sm:gap-5 sm:py-10 md:pt-17 lg:min-h-[640px] lg:grid-cols-[1fr_1.1fr_1fr] lg:gap-8 lg:py-12 lg:pt-17">
                <motion.div
                    {...enterFrom(language === "ar" ? -24 : 24)}
                    className="order-1 flex flex-col items-center text-center lg:items-start lg:text-start"
                >
                    <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-3.5 py-2 text-xs font-semibold tracking-wide text-foreground shadow-sm backdrop-blur-sm sm:text-sm">
                        <Sparkles
                            aria-hidden="true"
                            className="size-4 text-primary"
                        />
                        {t.banner.eyebrow}
                    </p>

                    <h1
                        id="home-hero-title"
                        className={`mt-5 max-w-xl text-balance text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-foreground sm:text-5xl lg:mt-6 ${
                            language === "en" ? "lg:text-5xl" : "lg:text-6xl"
                        }`}
                    >
                        <span className="block">{t.banner.title}</span>
                        <span
                            className={`mt-1 block text-primary ${
                                language === "en"
                                    ? "font-serif font-medium italic tracking-[-0.02em]"
                                    : "font-extrabold"
                            }`}
                        >
                            {t.banner.highlight}
                        </span>
                    </h1>

                    <Link
                        to={firstCategoryPath}
                        className="group mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-none rounded-tl-2xl rounded-tr-2xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:mt-7"
                    >
                        {t.banner.order}
                        <ArrowUpRight
                            aria-hidden="true"
                            className="size-4 transition-transform group-hover:-translate-y-0.5 rtl:rotate-[-90deg]"
                        />
                    </Link>
                </motion.div>

                <motion.div
                    initial={
                        shouldReduceMotion
                            ? false
                            : { opacity: 0, scale: 0.92, y: 24 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={
                        shouldReduceMotion
                            ? { duration: 0 }
                            : {
                                  type: "spring",
                                  stiffness: 72,
                                  damping: 18,
                                  delay: 0.12,
                              }
                    }
                    className="relative order-2 mx-auto flex h-[330px] w-full max-w-[360px] items-center justify-center sm:h-[420px] sm:max-w-[420px] lg:h-[520px] lg:max-w-none"
                >
                    <motion.div
                        aria-hidden="true"
                        className="absolute left-1/2 top-1/2 size-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80 bg-white/40 shadow-[0_24px_70px_rgba(87,67,98,0.12)]"
                        animate={
                            shouldReduceMotion
                                ? undefined
                                : {
                                      scale: [1, 1.035, 1],
                                      opacity: [0.55, 0.9, 0.55],
                                  }
                        }
                        transition={{
                            duration: 6,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="absolute left-1/2 top-1/2 size-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/10"
                    />
                    <motion.img
                        src={cakeImage}
                        alt={
                            language === "ar"
                                ? "كعكة احتفالية مزينة"
                                : "A decorated celebration cake"
                        }
                        className="relative z-10 h-full w-full object-contain drop-shadow-[0_24px_24px_rgba(80,57,91,0.2)]"
                        animate={
                            shouldReduceMotion
                                ? undefined
                                : { y: [0, -9, 0], scale: [1, 1.012, 1] }
                        }
                        transition={{
                            duration: 4.8,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: 0.8,
                        }}
                        fetchPriority="high"
                    />
                    <motion.div
                        aria-hidden="true"
                        className="absolute end-[12%] top-[20%] z-20"
                        animate={
                            shouldReduceMotion
                                ? undefined
                                : { opacity: [0.45, 1, 0.45], scale: [0.85, 1.15, 0.85] }
                        }
                        transition={{
                            duration: 2.8,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    >
                        <Sparkles className="size-6 text-primary/70" />
                    </motion.div>
                    <motion.div
                        aria-hidden="true"
                        className="absolute start-[12%] top-[42%] z-20"
                        animate={
                            shouldReduceMotion
                                ? undefined
                                : { y: [0, -7, 0], opacity: [0.55, 1, 0.55] }
                        }
                        transition={{
                            duration: 3.4,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: 0.6,
                        }}
                    >
                        <Sparkles className="size-4 text-accent" />
                    </motion.div>
                </motion.div>

                <motion.div
                    {...enterFrom(language === "ar" ? 24 : -24, 0.18)}
                    className="order-3 mx-auto max-w-md text-center lg:ms-auto lg:me-0 lg:border-s lg:border-primary/20 lg:ps-7 lg:text-start"
                >
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                        {t.banner.rightEyebrow}
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl">
                        {t.banner.sideTitle}
                    </h2>
                    <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                        {t.banner.description}
                    </p>
                    <div
                        aria-hidden="true"
                        className="mx-auto mt-5 h-1 w-14 rounded-full bg-primary/35 lg:mx-0"
                    />
                </motion.div>
            </div>
        </section>
    );
};

export default CakeBanner;
