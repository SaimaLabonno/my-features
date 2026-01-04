import Booking from "../models/booking.model.js";
import Payment from "../models/payment.model.js";

function makeRef() {
  return `TRIPMATE-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export const simulatePayment = async (req, res) => {
  try {
    const { bookingId, method, amount, currency, forceStatus } = req.body;

    if (!bookingId || !amount) {
      return res
        .status(400)
        .json({ success: false, message: "bookingId and amount are required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    if (booking.status === "cancelled") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Cannot pay for a cancelled booking",
        });
    }

    if (booking.paymentStatus === "PAID") {
      return res
        .status(400)
        .json({ success: false, message: "Booking is already paid" });
    }

    const amt = Number(amount);
    if (Number.isNaN(amt) || amt <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "amount must be a positive number" });
    }

    let status = "SUCCESS";
    if (forceStatus === "SUCCESS" || forceStatus === "FAILED") {
      status = forceStatus;
    } else {
      status = Math.random() < 0.8 ? "SUCCESS" : "FAILED";
    }

    const payment = await Payment.create({
      bookingId,
      amount: amt,
      currency: currency ? String(currency).toUpperCase() : "USD",
      method: method || "CARD",
      status,
      transactionRef: makeRef(),
      message:
        status === "SUCCESS"
          ? "Payment simulated successfully"
          : "Payment simulation failed",
    });

    booking.paymentStatus = status === "SUCCESS" ? "PAID" : "FAILED";
    booking.paymentId = payment._id;
    await booking.save();

    return res.status(201).json({
      success: true,
      message: "Payment simulation completed",
      data: {
        payment,
        booking: {
          _id: booking._id,
          status: booking.status,
          paymentStatus: booking.paymentStatus,
          paymentId: booking.paymentId,
        },
      },
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message || "Invalid request" });
  }
};

export const getPaymentByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId).populate("paymentId");
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    return res.status(200).json({
      success: true,
      data: {
        bookingId: booking._id,
        totalPrice: booking.totalPrice,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        payment: booking.paymentId || null,
        startDate: booking.startDate,
        endDate: booking.endDate,
        type: booking.type
      },
    });
  } catch (err) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid booking id" });
  }
};
