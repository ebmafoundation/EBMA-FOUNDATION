import express from "express"
import { createOrder, paymentVerify } from "../controllers/payment.controller.js";

const PaymentRouter = express.Router();

PaymentRouter.post("/createorder",createOrder)
PaymentRouter.post("/varifypayment",paymentVerify)

export default PaymentRouter;