import Coupon from "../models/coupon.model.js";
import ErrorHandler from "../utils/errorHandler.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
    assertCouponUsageAvailable,
    calculateCouponEligibleSubtotal,
    normalizeCouponCode,
    resolveCouponDiscount,
} from "../services/coupon.service.js";
import {
    createCouponSchema,
    updateCouponSchema,
} from "../validations/coupon.validation.js";

const KUWAIT_OFFSET_MS = 3 * 60 * 60 * 1000;

const toExpiryEndOfDay = (date) =>
    new Date(`${date}T23:59:59.999+03:00`);

const toExpiryDateInput = (date) =>
    new Date(
        new Date(date).getTime() + KUWAIT_OFFSET_MS,
    )
        .toISOString()
        .slice(0, 10);

const isDuplicateCodeError = (error) => error?.code === 11000;

export const getAdminCoupons = asyncHandler(async (req, res) => {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        message: "Coupons fetched successfully",
        data: coupons,
    });
});

export const createCoupon = asyncHandler(async (req, res) => {
    const values = createCouponSchema.parse(req.body);

    try {
        const coupon = await Coupon.create({
            code: normalizeCouponCode(values.code),
            type: values.type,
            value: Number(values.value),
            expiresAt: toExpiryEndOfDay(values.expiresAt),
            ...(values.minimumOrderAmount !== undefined
                ? { minimumOrderAmount: Number(values.minimumOrderAmount) }
                : {}),
            ...(values.usageLimitPerUser !== undefined
                ? { usageLimitPerUser: Number(values.usageLimitPerUser) }
                : {}),
            isActive: values.isActive,
        });

        return res.status(201).json({
            success: true,
            message: "Coupon created successfully",
            data: coupon,
        });
    } catch (error) {
        if (isDuplicateCodeError(error)) {
            throw new ErrorHandler("Coupon code already exists", 409);
        }

        throw error;
    }
});

export const updateCoupon = asyncHandler(async (req, res) => {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
        throw new ErrorHandler("Coupon not found", 404);
    }

    const changes = updateCouponSchema.parse(req.body);
    const minimumOrderAmountProvided =
        Object.prototype.hasOwnProperty.call(
            req.body,
            "minimumOrderAmount",
        );
    const usageLimitPerUserProvided =
        Object.prototype.hasOwnProperty.call(
            req.body,
            "usageLimitPerUser",
        );
    const values = createCouponSchema.parse({
        code: changes.code ?? coupon.code,
        type: changes.type ?? coupon.type,
        value: changes.value ?? coupon.value,
        expiresAt:
            changes.expiresAt ?? toExpiryDateInput(coupon.expiresAt),
        minimumOrderAmount: minimumOrderAmountProvided
            ? changes.minimumOrderAmount
            : coupon.minimumOrderAmount,
        usageLimitPerUser: usageLimitPerUserProvided
            ? changes.usageLimitPerUser
            : coupon.usageLimitPerUser,
        isActive: changes.isActive ?? coupon.isActive,
    });

    try {
        coupon.code = normalizeCouponCode(values.code);
        coupon.type = values.type;
        coupon.value = Number(values.value);
        coupon.expiresAt = toExpiryEndOfDay(values.expiresAt);
        coupon.minimumOrderAmount = values.minimumOrderAmount;
        coupon.usageLimitPerUser = values.usageLimitPerUser;
        coupon.isActive = values.isActive;

        await coupon.save();
    } catch (error) {
        if (isDuplicateCodeError(error)) {
            throw new ErrorHandler("Coupon code already exists", 409);
        }

        throw error;
    }

    return res.status(200).json({
        success: true,
        message: "Coupon updated successfully",
        data: coupon,
    });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);

    if (!coupon) {
        throw new ErrorHandler("Coupon not found", 404);
    }

    return res.status(200).json({
        success: true,
        message: "Coupon deleted successfully",
    });
});

export const applyCoupon = asyncHandler(async (req, res) => {
    const subtotal = await calculateCouponEligibleSubtotal({
        items: req.body.items,
        addOns: req.body.addOns,
    });
    const result = await resolveCouponDiscount(req.body.code, subtotal);
    const customerEmail = req.user?.email || req.body.customerEmail;

    if (customerEmail || req.user?._id) {
        await assertCouponUsageAvailable({
            coupon: result.coupon,
            userId: req.user?._id,
            email: customerEmail,
        });
    }

    return res.status(200).json({
        success: true,
        message: "Coupon applied successfully",
        data: {
            couponCode: result.coupon.code,
            type: result.coupon.type,
            value: result.coupon.value,
            subtotal: result.eligibleSubtotal,
            discountAmount: result.discountAmount,
            totalPrice: result.totalPrice,
        },
    });
});
