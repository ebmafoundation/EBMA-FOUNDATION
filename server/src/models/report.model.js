import mongoose from "mongoose"
const reportSchema = new mongoose.Schema({
    reportTitel:{
        type: String,
        required: true,
    },
    reportText: {
        type: String,
        required: true,
        trim: true
    },
    pdfUrl: {
        type: String,
        required: true,
        unique: true
    },
    imageKitFileId: String
}, { timestamps: true, optimisticConcurrency: true })

const Report = mongoose.model("Report", reportSchema);
export default Report;
