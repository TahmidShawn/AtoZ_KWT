import { Router } from "express";
import {
    loginUser,
    logout,
    verifyEmail,
    resendVerification,
    refreshAccessToken,
    forgotPassword,
    resetPassword,
} from "../controllers/auth.controller.js";
import { isAuthenticatedUser } from "../middlewares/auth.middleware.js";
import { validateRequest } from "../middlewares/validation.middleware.js";
import {
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    verificationSchema,
} from "../validations/user.validation.js";
import { authLimiter } from "../middlewares/rateLimiter.middleware.js";

const router = Router();

// Login + signup (OTP) in one
router
    .route("/auth/login")
    .post(authLimiter, validateRequest(loginSchema), loginUser);

// Refresh access token
router.route("/auth/refresh-token").post(authLimiter, refreshAccessToken);

// Verify email (OTP)
router
    .route("/auth/verify-email")
    .post(authLimiter, validateRequest(verificationSchema), verifyEmail);

// Resend verification code
router
    .route("/auth/resend-verification")
    .post(
        authLimiter,
        validateRequest(forgotPasswordSchema),
        resendVerification,
    );

// Forgot password
router
    .route("/password/forgot")
    .post(authLimiter, validateRequest(forgotPasswordSchema), forgotPassword);

// Reset password
router
    .route("/password/reset/:token")
    .put(authLimiter, validateRequest(resetPasswordSchema), resetPassword);

// Logout
router.route("/auth/logout").post(isAuthenticatedUser, logout);

export default router;