import express from "express"
import { getAllBlog, getAllReport, subscribeEbma } from "../controllers/user.controller.js";
import { subscribeLimiter } from "../middleware/rateLimit.middleware.js";

const UserRouter = express.Router();

UserRouter.get("/all-blog", getAllBlog)
UserRouter.get("/all-report", getAllReport)
UserRouter.get("/add-subscribe", subscribeLimiter, subscribeEbma)

export default UserRouter;
