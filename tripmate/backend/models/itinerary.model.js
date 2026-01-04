import mongoose from "mongoose";

const itineraryDaySchema = new mongoose.Schema(
  {
    dayNumber: { type: Number, required: true },
    date: { type: Date, required: true },
    title: { type: String, required: true },
    items: [
      {
        time: { type: String, required: true },
        activity: { type: String, required: true },
        type: { type: String, default: "GENERAL" }
      }
    ]
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
  {
    userName: { type: String, required: true, trim: true },
    userEmail: { type: String, required: true, trim: true },

    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true
    },

    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TravelPackage",
      required: true
    },

    preferences: {
      pace: { type: String, enum: ["RELAXED", "BALANCED", "FAST"], default: "BALANCED" },
      interests: [{ type: String, trim: true }],
      budgetLevel: { type: String, enum: ["LOW", "MID", "HIGH"], default: "MID" }
    },

    days: [itineraryDaySchema]
  },
  { timestamps: true }
);

const Itinerary = mongoose.model("Itinerary", itinerarySchema);

export default Itinerary;
