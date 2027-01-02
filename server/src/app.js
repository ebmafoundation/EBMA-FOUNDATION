
import express from 'express'
import cors from "cors"
import cookieParser from "cookie-parser"
import errorHandler from './middleware/error.middleware.js';
import { apiLimiter } from './middleware/rateLimit.middleware.js';
import AdminRouter from './routes/admin.route.js';
import UserRouter from './routes/user.route.js';
import PaymentRouter from './routes/payment.route.js';
const app = express();
if (process.env.TRUSTED_PROXIES) {
    app.set("trust proxy", process.env.TRUSTED_PROXIES);
}
app.use(cors({
    origin: true,
    credentials: true,
    exposedHeaders: ["RateLimit", "RateLimit-Policy", "Retry-After"]
}));
app.use("/api", apiLimiter)
app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded())
app.use(express.static("public"))

app.use("/api/v1/admin", AdminRouter)
app.use("/api/v1/user", UserRouter)
app.use("/api/v1/payment", PaymentRouter)

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to Ngo API................."
    })
})
app.use(errorHandler)
export default app;
