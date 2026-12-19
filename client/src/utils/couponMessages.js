export const getCouponErrorMessage = (error, isArabic) => {
    const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to apply coupon";

    if (!isArabic) {
        return message;
    }

    if (message === "Invalid coupon code") {
        return "رمز القسيمة غير صالح.";
    }
    if (message === "Coupon has expired") {
        return "انتهت صلاحية هذه القسيمة.";
    }
    if (message === "Coupon is disabled") {
        return "هذه القسيمة غير مفعّلة.";
    }
    if (message === "Coupon usage limit reached") {
        return "لقد وصلت إلى الحد الأقصى لاستخدام هذه القسيمة.";
    }
    if (message === "Coupon is no longer available") {
        return "لم تعد هذه القسيمة متاحة.";
    }

    const minimumMatch = message.match(/Required:\s*([\d.]+)\s*KWD/i);
    if (minimumMatch) {
        return `الحد الأدنى للطلب لاستخدام هذه القسيمة هو ${minimumMatch[1]} د.ك.`;
    }

    return "تعذر تطبيق القسيمة. يرجى التحقق من المنتجات والمحاولة مرة أخرى.";
};
