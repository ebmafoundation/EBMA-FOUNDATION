import express from "express"
import { createOrder, paymentVerify } from "../controllers/payment.controller.js";
import { createOrderLimiter, verifyPaymentLimiter } from "../middleware/rateLimit.middleware.js";

const PaymentRouter = express.Router();

PaymentRouter.post("/createorder", createOrderLimiter, createOrder)
PaymentRouter.post("/varifypayment", verifyPaymentLimiter, paymentVerify)

export default PaymentRouter;
