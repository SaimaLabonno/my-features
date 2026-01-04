import express from "express";
import { generateItinerary, getItineraryByBooking, getAllItineraries } from "../controller/itinerary.controller.js";
import { authenticateToken } from "../midleware/auth.middleware.js";

const router = express.Router();

router.post("/generate", authenticateToken, generateItinerary);
router.get("/booking/:bookingId", authenticateToken, getItineraryByBooking);
router.get("/", authenticateToken, getAllItineraries);

export default router;
