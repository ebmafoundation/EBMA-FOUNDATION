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
        unique: true
    },
    amount:{
        type: Number,
        required: true,
        trim: true
    },
    phoneNo: {
        type: Number,
        required: true,
        trim: true
    },
    razorpayOrderId:{
        type: String,
        required: true,
        
    },
    currency:{
        type: String,
        required: true,
        default:"INR"
    },
    razorpaySignature:{
        type: String,
    },
    paymentStatus:{
        type:String,
        required:true,
        default:"created"
    },
}, { timestamps: true })

const Payment = mongoose.model("Payment", pymentSchema);
export default Payment;