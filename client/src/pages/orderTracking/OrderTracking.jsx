import { useState } from "react";
import { useSearchParams } from "react-router";
import { Clock3, Loader2, Package, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import OrderTimeline from "@/components/shared/orderTimeline/OrderTimeline";
import { PageTitle } from "@/components/shared/PageTitle";
import { useLanguage } from "@/context/LanguageContext";
import useGet from "@/hooks/useGet";
import {
    buildTrackingSteps,
    formatDate,
    getStatusClass,
    getStatusLabel,
} from "@/utils/orderStatus";

const OrderTracking = () => {
    const { language, t } = useLanguage();
    const ot = t.orderTracking;

    const [searchParams] = useSearchParams();
    const initialNumber = searchParams.get("orderNumber")?.trim() ?? "";

    const [orderId, setOrderId] = useState(initialNumber);
    const [trackedNumber, setTrackedNumber] = useState(initialNumber);

    const trimmed = orderId.trim();

    const {
        data: orderResponse,
        isError,
        isFetching,
    } = useGet({
        url: `/order/track/${encodeURIComponent(trackedNumber)}`,
        queryKey: ["track-order", trackedNumber],
        enabled: Boolean(trackedNumber),
        retry: false,
    });

    const order = orderResponse?.data;
    const trackingSteps = buildTrackingSteps(order, language);

    const handleSubmit = (event) => {
        event.preventDefault();

        const value = orderId.trim();

        if (!value) {
            return;
        }

        setTrackedNumber(value);
    };

    return (
        <>
            <PageTitle title={ot.pageTitle} description={ot.pageDescription} />
            <div className="min-h-[70vh] px-5 py-12 sm:px-7 lg:px-9 lg:py-16">
                <div className="mx-auto max-w-3xl">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="mb-3 text-sm font-semibold text-primary">
                            {ot.eyebrow}
                        </p>

                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            {ot.title}
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                            {ot.subtitle}
                        </p>
                    </div>

                    <Card className="mt-8 rounded-2xl border bg-background shadow-sm">
                        <CardContent className="p-5 sm:p-6">
                            <form
                                onSubmit={handleSubmit}
                                className="flex flex-col gap-3 sm:flex-row"
                            >
                                <Input
                                    value={orderId}
                                    onChange={(event) =>
                                        setOrderId(event.target.value)
                                    }
                                    placeholder={ot.placeholder}
                                    className="h-12 rounded-xl"
                                />

                                <Button
                                    type="submit"
                                    disabled={!trimmed || isFetching}
                                    className="h-12 rounded-xl px-6"
                                >
                                    {isFetching ? (
                                        <Loader2 className="me-2 size-4 animate-spin" />
                                    ) : (
                                        <Search className="me-2 size-4" />
                                    )}
                                    {ot.track}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {isFetching && (
                        <div className="mt-8 flex items-center justify-center py-10">
                            <Loader2 className="size-7 animate-spin text-primary" />
                        </div>
                    )}

                    {!isFetching && isError && trackedNumber && (
                        <Card className="mt-8 rounded-2xl border bg-background shadow-sm">
                            <CardContent className="flex flex-col items-center p-10 text-center">
                                <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
                                    <Package className="size-6 text-muted-foreground" />
                                </div>

                                <h2 className="text-lg font-bold text-foreground">
                                    {ot.notFoundTitle}
                                </h2>

                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                                    {ot.notFoundText}
                                </p>
                            </CardContent>
                        </Card>
                    )}

                    {!isFetching && !isError && order && (
                        <Card className="mt-8 rounded-2xl border bg-background shadow-sm">
                            <CardContent className="p-5 sm:p-6">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm font-semibold text-muted-foreground">
                                            {ot.orderNumber}
                                            {order.orderNumber}
                                        </p>

                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {ot.placedOn}{" "}
                                            {formatDate(order.createdAt, language)}
                                        </p>

                                        {order.itemCount > 0 && (
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {order.itemCount}{" "}
                                                {order.itemCount === 1
                                                    ? ot.item
                                                    : ot.items}
                                            </p>
                                        )}
                                    </div>

                                    <Badge
                                        variant="secondary"
                                        className={`w-fit rounded-lg px-3 py-1.5 ${getStatusClass(
                                            order.orderStatus,
                                        )}`}
                                    >
                                        {getStatusLabel(order.orderStatus, language)}
                                    </Badge>
                                </div>

                                <OrderTimeline
                                    steps={trackingSteps}
                                    language={language}
                                />

                                {order.orderStatus !== "cancelled" &&
                                    order.orderStatus !== "delivered" && (
                                        <div className="mt-7 flex items-start gap-3 rounded-xl bg-muted/60 p-4">
                                            <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" />

                                            <div>
                                                <p className="text-sm font-semibold">
                                                    {ot.estimatedDelivery}
                                                </p>

                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    {order.orderStatus ===
                                                    "out_for_delivery"
                                                        ? ot.onTheWay
                                                        : ot.outForDeliverySoon}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
};

export default OrderTracking;
