import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import cron from "node-cron";
import axios from "axios";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import calendarRoutes from "./routes/calendarRoutes.js";

dotenv.config();

connectDB();

const app = express();

const PORT = process.env.PORT || 5000;

const SERVER_URL =
    "https://traditional-villa-backend.onrender.com";

app.use(
    cors({
        origin: [
            "http://localhost:3000",
            "http://localhost:3001",
            "https://traditional-villa-frontend.vercel.app",
        ],
        credentials: true,
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"));
}

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "The Traditional Villa Backend Running",
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "API is healthy",
    });
});

// ✅ Keep alive API
app.get("/api/keep-alive", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is active 🚀",
        timestamp: new Date().toISOString(),
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/calendar", calendarRoutes);

// ✅ Self ping every 1 minute
cron.schedule("* * * * *", async () => {
    try {
        const { data } = await axios.get(`${SERVER_URL}/api/keep-alive`);

        console.log("✅ Self ping success:", data.message);
    } catch (error) {
        console.error("❌ Self ping failed:", error.message);
    }
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});