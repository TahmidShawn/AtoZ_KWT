import AddOn from "../models/addOn.model.js";
import Cake from "../models/cake.model.js";
import Coupon from "../models/coupon.model.js";
import Order from "../models/order.model.js";
import ErrorHandler from "../utils/errorHandler.js";

const round3 = (value) => Number(Number(value).toFixed(3));

export const normalizeCouponCode = (code = "") =>
    String(code).trim().toUpperCase();

export const calculateCouponDiscount = (
    coupon,
    eligibleSubtotal,
    now = new Date(),
) => {
    if (!coupon) {
        throw new ErrorHandler("Invalid coupon code", 400);
    }

    if (!coupon.isActive) {
        throw new ErrorHandler("Coupon is disabled", 400);
    }

    if (!coupon.expiresAt || new Date(coupon.expiresAt).getTime() <= now.getTime()) {
        throw new ErrorHandler("Coupon has expired", 400);
    }

    const subtotal = round3(eligibleSubtotal);

    if (
        coupon.minimumOrderAmount != null &&
        subtotal < Number(coupon.minimumOrderAmount)
    ) {
        throw new ErrorHandler(
            `Minimum order amount not met. Required: ${Number(coupon.minimumOrderAmount).toFixed(3)} KWD.`,
            400,
        );
    }

    const rawDiscount =
        coupon.type === "percentage"
            ? (subtotal * Number(coupon.value)) / 100
            : Number(coupon.value);

    return round3(Math.min(subtotal, Math.max(0, rawDiscount)));
};

export const calculateCouponEligibleSubtotal = async ({
    items,
    addOns = [],
    session,
}) => {
    const cakeIds = items.map((item) => item.cakeId);
    const uniqueCakeIds = [...new Set(cakeIds.map(String))];
    let cakeQuery = Cake.find({
        _id: { $in: uniqueCakeIds },
        isActive: true,
    });

    if (session) {
        cakeQuery = cakeQuery.session(session);
    }

    const cakes = await cakeQuery;

    if (cakes.length !== uniqueCakeIds.length) {
        throw new ErrorHandler(
            "One or more selected cakes are no longer available",
            400,
        );
    }

    const cakeMap = new Map(
        cakes.map((cake) => [cake._id.toString(), cake]),
    );
    let subtotal = 0;

    for (const item of items) {
        const cake = cakeMap.get(String(item.cakeId));
        const quantity = Number(item.quantity);

        if (!cake || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
            throw new ErrorHandler("Invalid coupon order items", 400);
        }

        const unitPrice = round3(cake.discountedPrice ?? cake.price);

        subtotal += round3(unitPrice * quantity);
    }

    if (addOns.length > 0) {
        const addOnIds = addOns.map((item) => item.addOnId);
        const uniqueAddOnIds = [...new Set(addOnIds.map(String))];
        let addOnQuery = AddOn.find({
            _id: { $in: uniqueAddOnIds },
            isActive: true,
        });

        if (session) {
            addOnQuery = addOnQuery.session(session);
        }

        const activeAddOns = await addOnQuery;

        if (activeAddOns.length !== uniqueAddOnIds.length) {
            throw new ErrorHandler(
                "One or more selected add-ons are no longer available",
                400,
            );
        }

        const addOnMap = new Map(
            activeAddOns.map((addOn) => [addOn._id.toString(), addOn]),
        );

        for (const item of addOns) {
            const addOn = addOnMap.get(String(item.addOnId));
            const quantity = Number(item.quantity);

            if (
                !addOn ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > 50
            ) {
                throw new ErrorHandler("Invalid coupon order add-ons", 400);
            }

            subtotal += round3(addOn.price * quantity);
        }
    }

    return round3(subtotal);
};

export const resolveCouponDiscount = async (
    code,
    eligibleSubtotal,
    session,
) => {
    const couponCode = normalizeCouponCode(code);
    let couponQuery = Coupon.findOne({ code: couponCode });

    if (session) {
        couponQuery = couponQuery.session(session);
    }

    const coupon = await couponQuery;
    const discountAmount = calculateCouponDiscount(
        coupon,
        eligibleSubtotal,
    );

    return {
        coupon,
        discountAmount,
        eligibleSubtotal: round3(eligibleSubtotal),
        totalPrice: round3(
            Math.max(0, eligibleSubtotal - discountAmount),
        ),
    };
};

export const assertCouponUsageCountWithinLimit = (
    usageLimitPerUser,
    usageCount,
) => {
    const usageLimit = Number(usageLimitPerUser);
    if (Number.isInteger(usageLimit) && usageLimit > 0 && usageCount >= usageLimit) {
        throw new ErrorHandler("Coupon usage limit reached", 400);
    }
};

export const assertCouponUsageAvailable = async ({
    coupon,
    userId,
    email,
    session,
}) => {
    const usageLimit = Number(coupon?.usageLimitPerUser);
    if (!Number.isInteger(usageLimit) || usageLimit < 1) {
        return;
    }

    const identityFilters = [];
    if (userId) {
        identityFilters.push({ user: userId });
    }
    if (email) {
        identityFilters.push({ customerEmail: String(email).trim().toLowerCase() });
    }
    if (identityFilters.length === 0) {
        throw new ErrorHandler(
            "A customer identity is required to use this coupon",
            400,
        );
    }

    const usageQuery = Order.countDocuments({
        $and: [
            {
                $or: [
                    { coupon: coupon._id },
                    { coupon: null, couponCode: normalizeCouponCode(coupon.code) },
                ],
            },
            { $or: identityFilters },
            { orderStatus: { $ne: "cancelled" } },
        ],
    });

    if (session) {
        usageQuery.session(session);
    }

    const usageCount = await usageQuery;
    assertCouponUsageCountWithinLimit(usageLimit, usageCount);
};

export const reserveCouponUsage = async ({ coupon, session }) => {
    const usageLimit = Number(coupon?.usageLimitPerUser);
    if (!Number.isInteger(usageLimit) || usageLimit < 1) {
        return;
    }

    const result = await Coupon.updateOne(
        {
            _id: coupon._id,
            isActive: true,
            usageLimitPerUser: usageLimit,
        },
        { $inc: { usageRevision: 1 } },
        { session },
    );

    if (result.matchedCount !== 1) {
        throw new ErrorHandler("Coupon is no longer available", 400);
    }
};
