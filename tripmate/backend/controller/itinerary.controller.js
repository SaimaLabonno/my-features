import Booking from "../models/booking.model.js";
import TravelPackage from "../models/travelPackage.model.js";
import Itinerary from "../models/itinerary.model.js";

function normalizeInterests(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((x) => String(x).trim().toUpperCase())
    .filter(Boolean);
}

function getDayCountInclusive(startDate, endDate) {
  const msPerDay = 24 * 60 * 60 * 1000;
  const s = new Date(startDate);
  const e = new Date(endDate);
  const diff = Math.floor((e - s) / msPerDay);
  return diff + 1;
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function buildActivityPool(destination, interests, budgetLevel) {
  const dest = destination || "your destination";

  const base = [
    { time: "09:00", activity: `Breakfast near central area of ${dest}`, type: "FOOD" },
    { time: "10:30", activity: `Local city walk / orientation in ${dest}`, type: "SIGHTSEEING" },
    { time: "13:00", activity: `Lunch (budget: ${budgetLevel})`, type: "FOOD" },
    { time: "15:00", activity: `Free time / rest`, type: "RELAX" },
    { time: "18:30", activity: `Evening market or popular street area of ${dest}`, type: "SIGHTSEEING" },
    { time: "20:00", activity: `Dinner (budget: ${budgetLevel})`, type: "FOOD" }
  ];

  const interestAddOns = [];

  if (interests.includes("NATURE")) {
    interestAddOns.push(
      { time: "11:30", activity: `Visit a nearby natural spot/park in ${dest}`, type: "NATURE" },
      { time: "16:30", activity: `Sunset viewpoint / scenic area`, type: "NATURE" }
    );
  }
  if (interests.includes("CULTURE")) {
    interestAddOns.push(
      { time: "11:30", activity: `Museum / heritage site visit in ${dest}`, type: "CULTURE" },
      { time: "16:30", activity: `Local cultural show / craft area`, type: "CULTURE" }
    );
  }
  if (interests.includes("FOOD")) {
    interestAddOns.push(
      { time: "14:30", activity: `Try a signature dish of ${dest} (recommended)`, type: "FOOD" },
      { time: "19:00", activity: `Food street / café hopping`, type: "FOOD" }
    );
  }
  if (interests.includes("ADVENTURE")) {
    interestAddOns.push(
      { time: "11:30", activity: `Adventure activity (short hike / water sport) near ${dest}`, type: "ADVENTURE" },
      { time: "16:30", activity: `Explore a less-crowded route / trail`, type: "ADVENTURE" }
    );
  }

  return { base, interestAddOns };
}

function pickDailyItems(pool, pace) {
  const base = [...pool.base];
  const addOns = [...pool.interestAddOns];

  let count;
  if (pace === "RELAXED") count = 4;
  else if (pace === "FAST") count = 7;
  else count = 6;

  const chosen = [];

  const addonCount = pace === "FAST" ? 2 : pace === "RELAXED" ? 1 : 1;
  for (let i = 0; i < addonCount && addOns.length > 0; i++) {
    chosen.push(addOns.shift());
  }

  while (chosen.length < count && base.length > 0) {
    const item = base.shift();
    if (!chosen.some((x) => x.time === item.time)) chosen.push(item);
  }

  chosen.sort((a, b) => a.time.localeCompare(b.time));
  return chosen;
}

export const generateItinerary = async (req, res) => {
  try {
    const { bookingId, userName, userEmail, preferences } = req.body;

    if (!bookingId || !userName || !userEmail) {
      return res.status(400).json({ success: false, message: "bookingId, userName, userEmail are required" });
    }

    const booking = await Booking.findById(bookingId).lean();
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({ success: false, message: "Cannot generate itinerary for a cancelled booking" });
    }

    if (booking.type !== "package") {
      return res.status(400).json({ success: false, message: "Itinerary can only be generated for package bookings" });
    }

    const pkg = await TravelPackage.findById(booking.travelPackage).lean();
    if (!pkg) {
      return res.status(404).json({ success: false, message: "Package not found for this booking" });
    }

    const pace = preferences?.pace || "BALANCED";
    const budgetLevel = preferences?.budgetLevel || "MID";
    const interests = normalizeInterests(preferences?.interests || []);

    const dayCount = getDayCountInclusive(booking.startDate, booking.endDate);

    const pool = buildActivityPool(pkg.destination, interests, budgetLevel);

    const days = [];
    for (let i = 0; i < dayCount; i++) {
      const date = addDays(booking.startDate, i);
      const items = pickDailyItems(pool, pace);

      days.push({
        dayNumber: i + 1,
        date,
        title: `Day ${i + 1} in ${pkg.destination}`,
        items
      });
    }

    const saved = await Itinerary.findOneAndUpdate(
      { bookingId },
      {
        userName: String(userName).trim(),
        userEmail: String(userEmail).trim(),
        bookingId,
        packageId: booking.travelPackage,
        preferences: { pace, interests, budgetLevel },
        days
      },
      { new: true, upsert: true }
    );

    return res.status(201).json({
      success: true,
      message: "Itinerary generated",
      data: saved
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to generate itinerary", error: err.message });
  }
};

export const getItineraryByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const it = await Itinerary.findOne({ bookingId })
      .populate("packageId");
    
    if (!it) return res.status(404).json({ success: false, message: "No itinerary found for this booking" });

    return res.status(200).json({ success: true, data: it });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to fetch itinerary", error: err.message });
  }
};

export const getAllItineraries = async (req, res) => {
  try {
    const itineraries = await Itinerary.find()
      .populate("packageId")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: itineraries });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to fetch itineraries", error: err.message });
  }
};
