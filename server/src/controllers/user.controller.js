import sendsubscribeemail from "../middleware/mailsendforsubscribe.middleare.js";
import Blog from "../models/blog.model.js";
import Report from "../models/report.model.js";
import Subscribe from "../models/subscribe.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js"

const getAllBlog = asyncHandler(async (req, res) => {
    const blogs = await Blog.find({blogState:"published"}).select("-imageKitFileId").lean();
    return res.json(new ApiResponse(200, blogs, "All blogs fetched successfully."))
})

const getAllReport = asyncHandler(async (req, res) => {
    const reports = await Report.find({}).select("-imageKitFileId").lean();
    return res.json(new ApiResponse(200, reports, "All annual reports fetched successfully."))
})

const subscribeEbma = asyncHandler(async (req, res) => {
    res.set("Cache-Control", "no-store");
    // Express also routes HEAD requests to GET handlers.
    if (req.method === "HEAD") return res.sendStatus(405);

    const { fullName, email } = req.query;
    if (typeof fullName !== "string" || !fullName.trim() || /[<>\r\n]/.test(fullName) ||
        typeof email !== "string" || /[<>"\r\n]/.test(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        throw new ApiError(400, "A full name and valid email address are required.");
    }

    const name = fullName.trim();
    const address = email.trim().toLowerCase();
    const existing = await Subscribe.exists({ email: address }).collation({ locale: "en", strength: 2 });
    if (existing) throw new ApiError(409, "This email is already subscribed.");

    try {
        await Subscribe.create({ fullName: name, email: address });
    } catch (error) {
        // The unique email index also covers simultaneous submissions.
        if (error.code === 11000) throw new ApiError(409, "This email is already subscribed.");
        throw error;
    }
    // The subscription is saved even if the admin notification fails.
    try {
        await sendsubscribeemail(name, address);
    } catch (error) {
        console.error("Subscriber notification failed:", error.message);
    }
    return res.status(201).json(new ApiResponse(201, null, "Successfully subscribed"));
})

export { getAllBlog, getAllReport , subscribeEbma}
