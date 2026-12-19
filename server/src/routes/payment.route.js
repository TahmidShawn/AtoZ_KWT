import { Router } from "express";
import {
    createPayment,
    paymentCallback,
    myFatoorahWebhook,
} from "../controllers/payment.controller.js";
import { maybeAuthenticatedUser } from "../middlewares/auth.middleware.js";
import { validateRequest } from "../middlewares/validation.middleware.js";
import { createPaymentSchema } from "../validations/payment.validation.js";
import { webhookLimiter } from "../middlewares/rateLimiter.middleware.js";

const router = Router();

router
    .route("/payments")
    .post(
        maybeAuthenticatedUser,
        validateRequest(createPaymentSchema),
        createPayment,
    );

router.route("/payments/callback").get(paymentCallback);

router.route("/payments/webhook").post(webhookLimiter, myFatoorahWebhook);

export default router;
