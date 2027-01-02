import mongoose from "mongoose"
const pymentSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true
    },
    amount: {
        type: Number,
        required: true,
        trim: true
    },
    phoneNo: {
        type: String,
        required: true,
    },
    panNumber: {
        type: String,
        required: true,
        trim: true,
        uppercase: true,
        match: /^[A-Z]{5}\d{4}[A-Z]$/,
    },
    razorpayOrderId: {
        type: String,
        required: true,

    },
    currency: {
        type: String,
        required: true,
        default: "INR"
    },
    razorpayPaymentId: {
        type: String,
    },
    razorpaySignature: {
        type: String,
    },
    paymentStatus: {
        type: String,
        required: true,
        default: "created"
    },
}, { timestamps: true })

const Payment = mongoose.model("Payment", pymentSchema);
export default Payment;
