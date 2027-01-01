import mongoose from "mongoose"
const blogSchema = new mongoose.Schema({
    blogTitel: {
        type: String,
        required: true,
        trim: true
    },
    blogContent: {
        type: String,
        required: true,
        trim: true
    },
    blogImageLink: {
        type: String,
        required: true,
    },
    blogState:{
        type: String,
        required: true,
        enum: ['published', 'draft'],
    },
    imageKitFileId: String
}, { timestamps: true, optimisticConcurrency: true })

const Blog = mongoose.model("Blog", blogSchema);
export default Blog;
