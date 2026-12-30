import Payment from "../models/payment.model.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js"
import crypto from 'crypto'
import Razorpay from 'razorpay'
import { ApiError } from "../utils/apiError.js";
import sendemail from "../middleware/mailsend.middleware.js";
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
})
const createOrder = asyncHandler(async (req, res) => {
    const { amount, fullName, email, phoneNo } = req.body;
    const options = {
        amount: amount * 100,
        currency: 'INR',
        receipt: 'receipt#1',
    };
    const order = await razorpay.orders.create(options);
    const newPayment = new Payment({
        fullName,
        email,
        amount,
        phoneNo,
        razorpayOrderId: order.id,
    })
    await newPayment.save();
    return res.json(new ApiResponse(201, order, "Order Created"))
})
const paymentVerify = asyncHandler(async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
    if (
        typeof razorpay_order_id !== "string" || !razorpay_order_id.trim() ||
        typeof razorpay_payment_id !== "string" || !razorpay_payment_id.trim() ||
        typeof razorpay_signature !== "string" || !/^[a-f0-9]{64}$/.test(razorpay_signature)
    ) {
        throw new ApiError(400, "Invalid or missing payment details.");
    }

    const order = await Payment.findOne({ razorpayOrderId: razorpay_order_id }).lean();
    if (!order) {
        throw new ApiError(404, "Order not found.");
    }

    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${order.razorpayOrderId}|${razorpay_payment_id}`)
        .digest();
    if (!crypto.timingSafeEqual(expectedSignature, Buffer.from(razorpay_signature, "hex"))) {
        throw new ApiError(400, "Invalid payment signature.");
    }

    const payment = await razorpay.payments.fetch(razorpay_payment_id);
    const amountInPaise = Math.round(order.amount * 100);
    if (
        payment.id !== razorpay_payment_id ||
        payment.order_id !== order.razorpayOrderId ||
        payment.status !== "captured" ||
        payment.amount !== amountInPaise ||
        payment.currency !== order.currency
    ) {
        throw new ApiError(400, "Your payment is not valid.");
    }

    const { matchedCount } = await Payment.updateOne(
        {
            _id: order._id,
            $or: [
                { paymentStatus: "created" },
                { paymentStatus: "Successful", razorpaySignature: razorpay_signature }
            ]
        },
        { $set: { paymentStatus: "Successful", razorpaySignature: razorpay_signature } }
    );
    if (!matchedCount) {
        throw new ApiError(409, "The order can no longer accept this payment.");
    }
    await sendemail(order.fullName,order.email,order.amount);
    return res.json(new ApiResponse(200, null, "Payment verified."));
})
export { createOrder,paymentVerify }