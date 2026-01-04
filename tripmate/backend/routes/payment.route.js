import express from "express";
const router = express.Router();

import {
  simulatePayment,
  getPaymentByBooking,
} from "../controller/payment.controller.js";

router.post("/simulate", simulatePayment);
router.get("/booking/:bookingId", getPaymentByBooking);

export default router;
