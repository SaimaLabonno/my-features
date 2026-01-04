import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./db/connectDb.js";
import userRoutes from "./routes/user.route.js";
import travelPackageRoutes from "./routes/travelPackage.route.js";
import flightRoutes from "./routes/flight.route.js";
import carRoutes from "./routes/car.route.js";
import hotelRoutes from "./routes/hotel.route.js";
import bookingRoutes from "./routes/booking.route.js";
import paymentRoutes from "./routes/payment.route.js";
import itineraryRoutes from "./routes/itinerary.route.js";
import safetyRoutes from "./routes/safety.route.js";
import restaurantRoutes from "./routes/restaurant.route.js";
import currencyRoutes from "./routes/currency.route.js";
import supportRoutes from "./routes/support.route.js";
import notificationRoutes from "./routes/notification.route.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });
connectDB();

const app = express();

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json());

app.use((err, req, res, next) => {
  res.status(500).json({ success: false, message: "Internal server error" });
});

app.use("/api/users", userRoutes);
app.use("/api/travelpackages", travelPackageRoutes);
app.use("/api/flights", flightRoutes);
app.use("/api/safety", safetyRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/currency", currencyRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/itineraries", itineraryRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {});
