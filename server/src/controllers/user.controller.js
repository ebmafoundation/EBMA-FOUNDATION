import sendsubscribeemail from "../middleware/mailsendforsubscribe.middleare.js";
import Blog from "../models/blog.model.js";
import Report from "../models/report.model.js";
import Subscribe from "../models/subscribe.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js"

const getAllBlog = asyncHandler(async (req, res) => {
    const blogs = await Blog.find({}).select("-imageKitFileId").lean();
    return res.json(new ApiResponse(200, blogs, "All blogs fetched successfully."))
})

const getAllReport = asyncHandler(async (req, res) => {
    const reports = await Report.find({}).select("-imageKitFileId").lean();
    return res.json(new ApiResponse(200, reports, "All annual reports fetched successfully."))
})

const subscribeEbma = asyncHandler(async (req, res) => {
    const { fullName, email } = req.body;
    if (!fullName || !email) {
        throw new ApiError(400, "All detiles are required.");
    }
    const isalreadySubscribe = await Subscribe.findOne({ email }).lean();
    if (isalreadySubscribe) {
        throw new ApiError(400, "Allready Subscribe.");
    }
    const newSubscribe = new Subscribe({
        fullName,
        email
    })
    await newSubscribe.save();
    await sendsubscribeemail(fullName, email)
    return res.json(new ApiResponse(201, null, "Successfully subscribed"))

})

export { getAllBlog, getAllReport , subscribeEbma}
