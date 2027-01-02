import mongoose from "mongoose";
import Blog from "../models/blog.model.js";
import Report from "../models/report.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadToImageKit, deleteFromImageKit } from "../utils/imageKit.js";
import Subscribe from "../models/subscribe.model.js";
import Admin from "../models/admin.model.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { options } from "../constants.js";
import Payment from "../models/payment.model.js";

function checkId(id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
        throw new ApiError(400, "Invalid id.");
    }
}

function requiredText(value, field) {
    if (typeof value !== "string" || !value.trim()) {
        throw new ApiError(400, `${field} is required.`);
    }
    return value.trim();
}

async function saveWithUpload(document, file, urlField, folder) {
    if (!file) return document.save();

    const oldFileId = document.imageKitFileId;
    const upload = await uploadToImageKit(file.buffer, file.originalname, folder);
    document[urlField] = upload.url;
    document.imageKitFileId = upload.fileId;

    try {
        await document.save();
    } catch (error) {
        await deleteFromImageKit(upload.fileId);
        throw error;
    }

    await deleteFromImageKit(oldFileId);
}

async function saveBlog(blog, file) {
    if (!["draft", "published"].includes(blog.blogState)) {
        throw new ApiError(400, "Choose draft or published.");
    }
    if (file && (!file.mimetype.startsWith("image/") || !file.size)) {
        throw new ApiError(400, "Choose an image for the blog.");
    }
    await saveWithUpload(blog, file, "blogImageLink", "/blogs");
}
const getAllBlogAdmin = asyncHandler(async (req, res) => {
    const blogs = await Blog.find().select("-imageKitFileId").lean();
    return res.json(new ApiResponse(200, blogs, "All blogs fetched successfully."))
})
const adminRegister= asyncHandler(async(req,res)=>{
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) {
        throw new ApiError(400, "All data are Required.")
    }
    const isHaveAccount = await Admin.findOne({ email });
    if (isHaveAccount) {
        throw new ApiError(400, "You already have an account.")
    }
    const slat = await bcrypt.genSalt(12);
    const haspass = await bcrypt.hash(password, slat);
    const newAdmin = new Admin({
        fullName,
        email,
        password: haspass

    })
    await newAdmin.save();
    return res.status(201).json(new ApiResponse(201, null, "New Admin register Successfully."))

})
const loginAdmin = asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
        throw new ApiError(400, "Email and password are required.")
    }
    const admin = await Admin.findOne({ email: email.trim() });
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
        throw new ApiError(401, "Incorrect email or password.")
    }
    const secret = process.env.JWT_SECRET || process.env.JWT_SERECT;
    if (!secret) throw new ApiError(500, "Admin authentication is not configured.");
    const authToken = jwt.sign({
        userId: admin._id,
        email: admin.email,
        userType: "admin"
    }, secret, { expiresIn: "7d" });
    return res
        .status(200)
        .cookie("authToken", authToken, options)
        .json(
            new ApiResponse(200, null, "Signed in.")
        )

})


const addBlog = asyncHandler(async (req, res) => {
    const { blogTitel, blogContent, blogState } = req.body || {};
    if (!req.file) throw new ApiError(400, "Upload an image for the blog.");

    const blog = new Blog({
        blogTitel: requiredText(blogTitel, "Blog title"),
        blogContent: requiredText(blogContent, "Blog content"),
        blogState: requiredText(blogState, "Blog State")
    })
    await saveBlog(blog, req.file);
    return res.status(201).json(new ApiResponse(201, blog, "Blog created successfully."))
})

const updateBlog = asyncHandler(async (req, res) => {
    const { id } = req.params;
    checkId(id);
    const { blogTitel, blogContent, blogState } = req.body || {};
    if (blogTitel === undefined && blogContent === undefined && blogState === undefined && !req.file) {
        throw new ApiError(400, "Provide a blog title, content , state or image.");
    }

    const blog = await Blog.findById(id);
    if (!blog) throw new ApiError(404, "Blog not found.");

    if (blogTitel !== undefined) blog.blogTitel = requiredText(blogTitel, "Blog title");
    if (blogContent !== undefined) blog.blogContent = requiredText(blogContent, "Blog content");
    if (blogState !== undefined) blog.blogState = requiredText(blogState, "Blog State");
    await saveBlog(blog, req.file);
    return res.json(new ApiResponse(200, blog, "Blog updated successfully."))
})

const deleteBlog = asyncHandler(async (req, res) => {
    const { id } = req.params;
    checkId(id);
    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) throw new ApiError(404, "Blog not found.");

    await deleteFromImageKit(blog.imageKitFileId);
    return res.json(new ApiResponse(200, null, "Blog deleted successfully."))
})

async function saveReport(report, file) {
    if (file && (file.mimetype !== "application/pdf" || file.buffer.toString("latin1", 0, 5) !== "%PDF-")) {
        throw new ApiError(400, "Choose a PDF for the annual report.");
    }
    await saveWithUpload(report, file, "pdfUrl", "/annual-reports");
}

const addReport = asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, "Upload the annual report PDF.");

    const report = new Report({
        reportText: requiredText(req.body?.reportText, "Report text"),
        reportTitel: requiredText(req.body?.reportTitel, "Report titel")
    })
    await saveReport(report, req.file);
    return res.status(201).json(new ApiResponse(201, report, "Annual report created successfully."))
})

const updateReport = asyncHandler(async (req, res) => {
    const { id } = req.params;
    checkId(id);
    const { reportText, reportTitel } = req.body || {};
    if (reportText === undefined && reportTitel === undefined && !req.file) {
        throw new ApiError(400, "Provide a title, report text or a PDF.");
    }

    const report = await Report.findById(id);
    if (!report) throw new ApiError(404, "Annual report not found.");

    if (reportText !== undefined) report.reportText = requiredText(reportText, "Report text");
    if (reportTitel !== undefined) report.reportTitel = requiredText(reportTitel, "Report title");
    await saveReport(report, req.file);
    return res.json(new ApiResponse(200, report, "Annual report updated successfully."))
})

const deleteReport = asyncHandler(async (req, res) => {
    const { id } = req.params;
    checkId(id);
    const report = await Report.findByIdAndDelete(id);
    if (!report) throw new ApiError(404, "Annual report not found.");

    await deleteFromImageKit(report.imageKitFileId);
    return res.json(new ApiResponse(200, null, "Annual report deleted successfully."))
})

const getAllSubscribe=asyncHandler(async(req,res)=>{
    const allSubscribeData= await Subscribe.find({}).lean();
    return res.json(new ApiResponse(200, allSubscribeData, "All subscriber fetched successfully."))
})

const getAllDonerData= asyncHandler(async(req,res)=>{
    const allDonerData= await Payment.find({}).select("fullName email amount phoneNo panNumber razorpayPaymentId paymentStatus").lean();
    return res.json(new ApiResponse(200,allDonerData,"All doner data fetched successfully."))
})

export { addBlog, updateBlog, deleteBlog, addReport, updateReport, deleteReport ,getAllSubscribe,getAllBlogAdmin,loginAdmin,adminRegister,getAllDonerData}
