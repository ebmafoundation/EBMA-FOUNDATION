import Payment from "../models/payment.model.js";
import { asyncHandler } from "./asyncHandler.js";

const processSuccessfulPayment = asyncHandler(async (order, razorpay_signature) => {
    const updateData = {
        paymentStatus: "Successful",
        razorpaySignature: razorpay_signature
    }
    const Id = order._id;
    await Payment.findByIdAndUpdate(Id, { $set: updateData },
        { new: true });
    
    return true
    


})

export default processSuccessfulPayment;