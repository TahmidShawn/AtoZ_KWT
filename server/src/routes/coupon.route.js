import { Router } from "express";
import {
    applyCoupon,
    createCoupon,
    deleteCoupon,
    getAdminCoupons,
    updateCoupon,
} from "../controllers/coupon.controller.js";
import {
    authorizeRoles,
    isAuthenticatedUser,
    maybeAuthenticatedUser,
} from "../middlewares/auth.middleware.js";
import { orderLimiter } from "../middlewares/rateLimiter.middleware.js";
import { validateRequest } from "../middlewares/validation.middleware.js";
import {
    applyCouponSchema,
    createCouponSchema,
    updateCouponSchema,
} from "../validations/coupon.validation.js";

const router = Router();

router
    .route("/admin/coupons")
    .get(isAuthenticatedUser, authorizeRoles("admin"), getAdminCoupons)
    .post(
        isAuthenticatedUser,
        authorizeRoles("admin"),
        validateRequest(createCouponSchema),
        createCoupon,
    );

router
    .route("/admin/coupons/:id")
    .put(
        isAuthenticatedUser,
        authorizeRoles("admin"),
        validateRequest(updateCouponSchema),
        updateCoupon,
    )
    .delete(isAuthenticatedUser, authorizeRoles("admin"), deleteCoupon);

router
    .route("/coupons/apply")
    .post(
        maybeAuthenticatedUser,
        orderLimiter,
        validateRequest(applyCouponSchema),
        applyCoupon,
    );

export default router;
