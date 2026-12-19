import { z } from "zod";

const codeSchema = z
    .string({ error: "Coupon code is required" })
    .trim()
    .min(3, "Coupon code must be at least 3 characters")
    .max(32, "Coupon code cannot exceed 32 characters")
    .regex(/^[A-Za-z0-9_-]+$/, "Coupon code can only contain letters, numbers, - or _")
    .transform((value) => value.toUpperCase());

const typeSchema = z.enum(["percentage", "fixed"], {
    error: "Coupon type must be percentage or fixed amount",
});

const valueSchema = z.coerce
    .number({ error: "Coupon value is required" })
    .finite("Coupon value must be a valid number")
    .positive("Coupon value must be greater than zero");

const expiryDateSchema = z
    .string({ error: "Coupon expiry date is required" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid coupon expiry date")
    .refine((value) => {
        const date = new Date(`${value}T00:00:00.000Z`);
        return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, "Enter a valid coupon expiry date");

const minimumOrderAmountSchema = z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    z.coerce
        .number()
        .finite("Minimum order amount must be a valid number")
        .min(0, "Minimum order amount cannot be negative")
        .refine(
            (value) => Number(value.toFixed(3)) === value,
            "Minimum order amount must have up to 3 decimal places",
        )
        .optional(),
);

const usageLimitPerUserSchema = z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    z.coerce
        .number()
        .int("Usage limit must be a whole number")
        .min(1, "Usage limit must be at least one")
        .optional(),
);

const couponFields = {
    code: codeSchema,
    type: typeSchema,
    value: valueSchema,
    expiresAt: expiryDateSchema,
    minimumOrderAmount: minimumOrderAmountSchema,
    usageLimitPerUser: usageLimitPerUserSchema,
};

const validatePercentage = (coupon, context) => {
    if (coupon.type === "percentage" && coupon.value > 100) {
        context.addIssue({
            code: "custom",
            path: ["value"],
            message: "Percentage coupons cannot exceed 100%",
        });
    }

    if (
        coupon.type === "fixed" &&
        Number(coupon.value.toFixed(3)) !== coupon.value
    ) {
        context.addIssue({
            code: "custom",
            path: ["value"],
            message: "Fixed coupon amounts must have up to 3 decimal places",
        });
    }
};

export const createCouponSchema = z
    .object({
        ...couponFields,
        isActive: z.boolean().default(true),
    })
    .strict()
    .superRefine(validatePercentage);

export const updateCouponSchema = z
    .object({
        ...couponFields,
        isActive: z.boolean(),
    })
    .partial()
    .strict()
    .superRefine((coupon, context) => {
        if (coupon.type && coupon.value !== undefined) {
            validatePercentage(coupon, context);
        }
    });

export const couponCodeSchema = codeSchema;

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid item ID");

const orderItemSchema = z
    .object({
        cakeId: objectId,
        quantity: z.number().int().min(1).max(50),
    })
    .strict();

const addOnItemSchema = z
    .object({
        addOnId: objectId,
        quantity: z.number().int().min(1).max(50),
    })
    .strict();

export const applyCouponSchema = z
    .object({
        code: couponCodeSchema,
        customerEmail: z.string().email().optional(),
        items: z
            .array(orderItemSchema)
            .min(1, "Please select at least one cake")
            .max(50, "You cannot order more than 50 items at once")
            .refine(
                (items) =>
                    new Set(items.map((item) => item.cakeId)).size ===
                    items.length,
                "Duplicate cake items are not allowed",
            ),
        addOns: z
            .array(addOnItemSchema)
            .max(50, "You cannot select more than 50 add-ons")
            .refine(
                (items) =>
                    new Set(items.map((item) => item.addOnId)).size ===
                    items.length,
                "Duplicate add-ons are not allowed",
            )
            .default([]),
    })
    .strict();
