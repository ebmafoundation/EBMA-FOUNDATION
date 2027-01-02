import { MINUTE, rateLimit } from "express-rate-limit";
import { ApiError } from "../utils/apiError.js";

function createLimiter(identifier, limit, { windowMs = 15 * MINUTE, skipSuccessfulRequests = false } = {}) {
    return rateLimit({
        identifier,
        limit,
        windowMs,
        skipSuccessfulRequests,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        handler(req, res, next) {
            res.set("Cache-Control", "no-store");
            next(new ApiError(429, "Too many requests. Please try again later."));
        },
    });
}

export const apiLimiter = createLimiter("api", 120, { windowMs: MINUTE });
export const loginLimiter = createLimiter("admin-login", 5, { skipSuccessfulRequests: true });
export const subscribeLimiter = createLimiter("subscribe", 5);
export const createOrderLimiter = createLimiter("create-order", 10);
export const verifyPaymentLimiter = createLimiter("verify-payment", 30);
