import express from "express"
import { addBlog, updateBlog, deleteBlog, addReport, updateReport, deleteReport, getAllSubscribe, getAllBlogAdmin, adminRegister, loginAdmin, getAllDonerData } from "../controllers/admin.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { verifyAdmin } from "../middleware/admin.middleware.js";
import { loginLimiter } from "../middleware/rateLimit.middleware.js";
import { getAllReport } from "../controllers/user.controller.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { options } from "../constants.js";

const AdminRouter = express.Router();

// The public API permits cross-origin requests. Restrict cookie-based admin access.
AdminRouter.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    const origin = req.get("Origin");
    const local = process.env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    if (origin && !local && origin !== process.env.ADMIN_ORIGIN && origin !== `${req.protocol}://${req.get("host")}`) {
        return res.status(403).json(new ApiResponse(403, null, "Admin origin is not allowed."));
    }
    next();
});

AdminRouter.post("/login", loginLimiter, loginAdmin)
AdminRouter.post("/logout", (req, res) => {
    const { path, httpOnly, secure, sameSite } = options;
    res.clearCookie("authToken", { path, httpOnly, secure, sameSite })
        .json(new ApiResponse(200, null, "Signed out."));
})

AdminRouter.use(verifyAdmin)
AdminRouter.get("/session", (req, res) => res.json(new ApiResponse(200, null)))

AdminRouter.post("/add-blog", upload.single("blogimage"), addBlog)
AdminRouter.patch("/update-blog/:id", upload.single("blogimage"), updateBlog)
AdminRouter.delete("/delete-blog/:id", deleteBlog)
AdminRouter.get("/all-blog", getAllBlogAdmin)
AdminRouter.post("/register", adminRegister)

AdminRouter.get("/resources/all-blog", getAllReport)
AdminRouter.post("/add-report", upload.single("pdf"), addReport)
AdminRouter.patch("/update-report/:id", upload.single("pdf"), updateReport)
AdminRouter.delete("/delete-report/:id", deleteReport)
AdminRouter.get("/get-all-subscriber", getAllSubscribe)
AdminRouter.get("/get-all-doner", getAllDonerData)

export default AdminRouter;
