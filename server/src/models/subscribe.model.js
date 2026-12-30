import mongoose from "mongoose"
const subscribeSchema = new mongoose.Schema({
    fullName:{
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
}, { timestamps: true})

const Subscribe = mongoose.model("Subscribe", subscribeSchema);
export default Subscribe;
