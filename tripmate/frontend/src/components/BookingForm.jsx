import { useMemo, useState } from "react";
import { api } from "../api";

export function BookingForm({ flights, hotels, cars }) {
  const [type, setType] = useState("flight");
  const [selection, setSelection] = useState({ flight: "", hotel: "", car: "" });
  const [dates, setDates] = useState({ startDate: "", endDate: "" });
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  const options = useMemo(() => ({
    flight: flights.map((f) => ({ id: f._id, label: `${f.airline} ${f.flightNumber}`, price: f.price })),
    hotel: hotels.map((h) => ({ id: h._id, label: h.name, price: h.pricePerNight })),
    car: cars.map((c) => ({ id: c._id, label: `${c.make} ${c.model}`, price: c.pricePerDay })),
  }), [flights, hotels, cars]);

  const calculateTotalPrice = () => {
    const numDays = dates.startDate && dates.endDate 
      ? Math.max(1, Math.ceil((new Date(dates.endDate) - new Date(dates.startDate)) / (1000 * 60 * 60 * 24)))
      : 1;

    if (type === "flight" && selection.flight) {
      const flight = flights.find(f => f._id === selection.flight);
      return flight ? flight.price : 0;
    } else if (type === "hotel" && selection.hotel) {
      const hotel = hotels.find(h => h._id === selection.hotel);
      return hotel ? hotel.pricePerNight * numDays : 0;
    } else if (type === "car" && selection.car) {
      const car = cars.find(c => c._id === selection.car);
      return car ? car.pricePerDay * numDays : 0;
    }
    return 0;
  };

  const totalPrice = calculateTotalPrice();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const payload = {
        type,
        startDate: dates.startDate,
        endDate: dates.endDate,
        totalPrice: totalPrice,
        flight: selection.flight || undefined,
        hotel: selection.hotel || undefined,
        car: selection.car || undefined,
        user: "demo-user",
      };
      const res = await api.createBooking(payload);
      setMessage(`Booking created: ${res._id}`);
      setSelection({ flight: "", hotel: "", car: "" });
      setDates({ startDate: "", endDate: "" });
    } catch (err) {
      setMessage(err.message || "Failed to create booking");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-5">
      <h3 className="text-lg font-bold text-gray-900 mb-3">Quick Booking</h3>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={() => setType("flight")} className={`px-4 py-2 rounded ${type === "flight" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-900"}`}>Flight</button>
          <button type="button" onClick={() => setType("hotel")} className={`px-4 py-2 rounded ${type === "hotel" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-900"}`}>Hotel</button>
          <button type="button" onClick={() => setType("car")} className={`px-4 py-2 rounded ${type === "car" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-900"}`}>Car</button>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select {type}</label>
          <select value={selection[type] || ""} onChange={(e) => setSelection({ ...selection, [type]: e.target.value })} className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900">
            <option value="">Choose...</option>
            {(options[type] || []).map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <input type="date" value={dates.startDate} onChange={(e) => setDates({ ...dates, startDate: e.target.value })} className="border border-gray-300 rounded px-3 py-2 text-gray-900" placeholder="Start Date" />
          <input type="date" value={dates.endDate} onChange={(e) => setDates({ ...dates, endDate: e.target.value })} className="border border-gray-300 rounded px-3 py-2 text-gray-900" placeholder="End Date" />
        </div>

        <div className="bg-blue-50 border border-blue-300 rounded p-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Total:</span>
            <span className="text-xl font-bold text-blue-600">৳{totalPrice.toFixed(2)}</span>
          </div>
        </div>

        <button type="submit" disabled={pending} className="w-full py-3 rounded bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:bg-gray-400">
          {pending ? "Booking..." : "Book Now"}
        </button>
      </form>
      {message && <p className="mt-3 text-sm text-gray-600">{message}</p>}
    </div>
  );
}
