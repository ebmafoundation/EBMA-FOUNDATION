import express from "express"
import { getAllBlog, getAllReport, subscribeEbma } from "../controllers/user.controller.js";

const UserRouter = express.Router();

UserRouter.get("/all-blog", getAllBlog)
UserRouter.get("/all-report", getAllReport)
UserRouter.get("/add-subscribe", subscribeEbma)

export default UserRouter;
