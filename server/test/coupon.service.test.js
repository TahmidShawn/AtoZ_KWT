import assert from "node:assert/strict";
import test from "node:test";

import {
    assertCouponUsageCountWithinLimit,
    calculateCouponDiscount,
} from "../src/services/coupon.service.js";
import {
    createCouponSchema,
    updateCouponSchema,
} from "../src/validations/coupon.validation.js";

const now = new Date("2025-01-15T12:00:00.000Z");
const activeCoupon = {
    isActive: true,
    expiresAt: new Date("2025-01-16T00:00:00.000Z"),
    type: "percentage",
    value: 10,
};

test("rejects invalid, disabled, expired, and below-minimum coupons", () => {
    assert.throws(
        () => calculateCouponDiscount(null, 10, now),
        /Invalid coupon code/,
    );
    assert.throws(
        () =>
            calculateCouponDiscount(
                { ...activeCoupon, isActive: false },
                10,
                now,
            ),
        /Coupon is disabled/,
    );
    assert.throws(
        () =>
            calculateCouponDiscount(
                {
                    ...activeCoupon,
                    expiresAt: new Date("2025-01-14T23:59:59.999Z"),
                },
                10,
                now,
            ),
        /Coupon has expired/,
    );
    assert.throws(
        () =>
            calculateCouponDiscount(
                { ...activeCoupon, minimumOrderAmount: 20 },
                10,
                now,
            ),
        /Minimum order amount not met/,
    );
});

test("clamps fixed and percentage discounts to the eligible subtotal", () => {
    assert.equal(
        calculateCouponDiscount(
            { ...activeCoupon, type: "fixed", value: 50 },
            12.345,
            now,
        ),
        12.345,
    );
    assert.equal(
        calculateCouponDiscount(
            { ...activeCoupon, value: 100 },
            12.345,
            now,
        ),
        12.345,
    );
});

test("rejects percentage coupon values above 100", () => {
    assert.throws(() =>
        createCouponSchema.parse({
            code: "TOOMUCH",
            type: "percentage",
            value: 100.01,
            expiresAt: "2099-01-01",
            isActive: true,
        }),
    );
});

test("supports finite per-customer coupon limits and unlimited coupons", () => {
    const coupon = {
        code: "LIMITED",
        type: "percentage",
        value: 10,
        expiresAt: "2099-01-01",
        isActive: true,
    };

    for (const usageLimitPerUser of [1, 2, 5]) {
        assert.equal(
            createCouponSchema.parse({
                ...coupon,
                usageLimitPerUser,
            }).usageLimitPerUser,
            usageLimitPerUser,
        );
    }

    assert.equal(
        createCouponSchema.parse({
            ...coupon,
            usageLimitPerUser: null,
        }).usageLimitPerUser,
        undefined,
    );
    assert.equal(
        updateCouponSchema.parse({ usageLimitPerUser: null })
            .usageLimitPerUser,
        undefined,
    );
    assert.throws(() =>
        createCouponSchema.parse({
            ...coupon,
            usageLimitPerUser: 1.5,
        }),
    );
    assert.throws(() =>
        createCouponSchema.parse({
            ...coupon,
            usageLimitPerUser: 0,
        }),
    );

    assertCouponUsageCountWithinLimit(1, 0);
    assertCouponUsageCountWithinLimit(5, 4);
    assertCouponUsageCountWithinLimit(undefined, 100);
    assert.throws(
        () => assertCouponUsageCountWithinLimit(1, 1),
        /Coupon usage limit reached/,
    );
});
