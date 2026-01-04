import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export function BookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [flights, setFlights] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [cars, setCars] = useState([]);
  const [packages, setPackages] = useState([]);
  const [type, setType] = useState("package");
  const [selection, setSelection] = useState({ flight: "", hotel: "", car: "", travelPackage: "" });
  const [dates, setDates] = useState({ startDate: "", endDate: "" });
  const [hotelDays, setHotelDays] = useState(1);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [f, h, c, p] = await Promise.all([
          api.getFlights(),
          api.getHotels(),
          api.getCars(),
          api.getPackages(),
        ]);
        setFlights(f || []);
        setHotels(h || []);
        setCars(c || []);
        setPackages(p || []);

        const urlType = searchParams.get("type");
        const flightId = searchParams.get("flightId");
        const hotelId = searchParams.get("hotelId");
        const carId = searchParams.get("carId");
        const packageId = searchParams.get("packageId");

        if (packageId) {
          setType("package");
          setSelection({ ...selection, travelPackage: packageId });
        } else if (urlType === "flight" && flightId) {
          setType("flight");
          setSelection({ ...selection, flight: flightId });
        } else if (urlType === "hotel" && hotelId) {
          setType("hotel");
          setSelection({ ...selection, hotel: hotelId });
        } else if (urlType === "car" && carId) {
          setType("car");
          setSelection({ ...selection, car: carId });
        }
      } catch (err) {
      }
    };
    fetchData();
  }, [searchParams]);

  const options = useMemo(() => ({
    flight: flights.map((f) => ({ id: f._id, label: `${f.airline} ${f.flightNumber} (${f.origin} → ${f.destination})`, price: f.price })),
    hotel: hotels.map((h) => ({ id: h._id, label: `${h.name} · ${h.location}`, price: h.pricePerNight })),
    car: cars.map((c) => ({ id: c._id, label: `${c.make} ${c.model} · ${c.location}`, price: c.pricePerDay })),
    package: packages.map((p) => ({ id: p._id, label: `${p.title} · ${p.destination}`, price: p.price })),
  }), [flights, hotels, cars, packages]);

  const calculateTotalPrice = () => {
    let total = 0;

    if (type === "package" && selection.travelPackage) {
      const pkg = packages.find(p => p._id === selection.travelPackage);
      total = pkg ? (pkg.discountedPrice || pkg.price) : 0;
    } else if (type === "flight" && selection.flight) {
      const flight = flights.find(f => f._id === selection.flight);
      total = flight ? flight.price : 0; // 1 day
    } else if (type === "hotel" && selection.hotel) {
      const hotel = hotels.find(h => h._id === selection.hotel);
      total = hotel ? hotel.pricePerNight * hotelDays : 0;
    } else if (type === "car" && selection.car) {
      const car = cars.find(c => c._id === selection.car);
      total = car ? car.pricePerDay : 0; // 1 day
    } else if (type === "custom") {
      if (selection.flight) {
        const flight = flights.find(f => f._id === selection.flight);
        total += flight ? flight.price : 0; // 1 day
      }
      if (selection.hotel) {
        const hotel = hotels.find(h => h._id === selection.hotel);
        total += hotel ? hotel.pricePerNight * hotelDays : 0;
      }
      if (selection.car) {
        const car = cars.find(c => c._id === selection.car);
        total += car ? car.pricePerDay : 0; // 1 day
      }
    }

    return total;
  };

  const totalPrice = calculateTotalPrice();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      setMessage("Please log in to create a booking");
      return;
    }
    
    if (!dates.startDate) {
      setMessage("Please select start date");
      return;
    }
    
    // Calculate end date based on booking type
    let endDate = dates.startDate;
    const startDate = new Date(dates.startDate);
    
    if (type === "package" && selection.travelPackage) {
      const pkg = packages.find(p => p._id === selection.travelPackage);
      if (pkg && pkg.duration) {
        const end = new Date(startDate);
        end.setDate(end.getDate() + pkg.duration);
        endDate = end.toISOString().split('T')[0];
      }
    } else if (type === "hotel") {
      const end = new Date(startDate);
      end.setDate(end.getDate() + hotelDays);
      endDate = end.toISOString().split('T')[0];
    } else if (type === "flight" || type === "car") {
      // 1 day for flight and car
      const end = new Date(startDate);
      end.setDate(end.getDate() + 1);
      endDate = end.toISOString().split('T')[0];
    } else if (type === "custom") {
      if (selection.hotel) {
        const end = new Date(startDate);
        end.setDate(end.getDate() + hotelDays);
        endDate = end.toISOString().split('T')[0];
      } else {
        // Just flight/car - 1 day
        const end = new Date(startDate);
        end.setDate(end.getDate() + 1);
        endDate = end.toISOString().split('T')[0];
      }
    }
    
    setPending(true);
    setMessage("");
    try {
      const payload = {
        type,
        startDate: dates.startDate,
        endDate: endDate,
        totalPrice: totalPrice,
        user: localStorage.getItem("userId"),
      };

      if (type === "package") {
        if (!selection.travelPackage) {
          setMessage("Please select a package");
          setPending(false);
          return;
        }
        payload.travelPackage = selection.travelPackage;
      } else if (type === "custom") {
        if (!selection.flight && !selection.car) {
          setMessage("For custom bookings, select at least one transportation (flight or car)");
          setPending(false);
          return;
        }
        payload.flight = selection.flight || undefined;
        payload.hotel = selection.hotel || undefined;
        payload.car = selection.car || undefined;
      } else {
        if (!selection[type]) {
          setMessage(`Please select a ${type}`);
          setPending(false);
          return;
        }
        payload[type] = selection[type];
      }

      const res = await api.createBooking(payload);
      setMessage(`Booking created successfully! ID: ${res._id}`);
      setTimeout(() => navigate("/my-bookings"), 2000);
      setSelection({ flight: "", hotel: "", car: "", travelPackage: "" });
      setDates({ startDate: "", endDate: "" });
    } catch (err) {
      setMessage(err.message || "Failed to create booking");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{color: '#ffffff'}}>Create Booking</h1>
      <p className="text-gray-600 mb-8" style={{color: '#e5e7eb'}}>Book a full package or choose individual services</p>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">What would you like to book?</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {["package", "flight", "hotel", "car", "custom"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`px-4 py-3 rounded border text-sm font-medium ${
                    type === t
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {t === "custom" ? "Custom Trip" : t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {type === "package" ? (
            <Select
              label="Select Package"
              value={selection.travelPackage}
              onChange={(e) => setSelection({ ...selection, travelPackage: e.target.value })}
              options={options.package}
              required
            />
          ) : type === "custom" ? (
            <>
              <div className="bg-blue-50 border border-blue-300 rounded p-4 mb-4">
                <p className="text-sm text-blue-800 font-medium">Custom Trip Builder</p>
                <p className="text-xs text-gray-600 mt-1">
                  Choose your transportation (flight or car) and optionally add a hotel
                </p>
              </div>
              <Select
                label="Flight (optional)"
                value={selection.flight}
                onChange={(e) => setSelection({ ...selection, flight: e.target.value })}
                options={options.flight}
              />
              <Select
                label="Hotel (optional)"
                value={selection.hotel}
                onChange={(e) => setSelection({ ...selection, hotel: e.target.value })}
                options={options.hotel}
              />
              <Select
                label="Car (optional)"
                value={selection.car}
                onChange={(e) => setSelection({ ...selection, car: e.target.value })}
                options={options.car}
              />
              <p className="text-sm text-gray-600 bg-yellow-50 border border-yellow-300 rounded p-3">
                At least one of Flight or Car must be selected
              </p>
            </>
          ) : (
            <Select
              label={`Select ${type.charAt(0).toUpperCase() + type.slice(1)}`}
              value={selection[type]}
              onChange={(e) => setSelection({ ...selection, [type]: e.target.value })}
              options={options[type]}
              required
            />
          )}

          <div className="space-y-4">
            <Input
              label="Start Date"
              type="date"
              value={dates.startDate}
              onChange={(e) => setDates({ ...dates, startDate: e.target.value })}
              required
            />
            {(type === "hotel" || (type === "custom" && selection.hotel)) && (
              <Input
                label="Number of Days"
                type="number"
                min="1"
                value={hotelDays}
                onChange={(e) => setHotelDays(parseInt(e.target.value) || 1)}
                required
              />
            )}
            {type === "package" && selection.travelPackage && (() => {
              const pkg = packages.find(p => p._id === selection.travelPackage);
              return pkg ? (
                <div className="text-sm text-gray-600 bg-blue-50 border border-blue-300 rounded p-3">
                  Package Duration: {pkg.duration} days
                </div>
              ) : null;
            })()}
            {(type === "flight" || type === "car") && (
              <div className="text-sm text-gray-600 bg-blue-50 border border-blue-300 rounded p-3">
                {type === "flight" ? "Flight" : "Car rental"} is for 1 day
              </div>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-300 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-medium text-gray-700">Total Price:</span>
              <span className="text-2xl font-bold text-blue-600">৳{totalPrice.toFixed(2)}</span>
            </div>
            {type === "hotel" && (
              <p className="text-xs text-gray-600 mt-2">
                Calculated for {hotelDays} {hotelDays === 1 ? 'day' : 'days'}
              </p>
            )}
            {(type === "flight" || type === "car") && (
              <p className="text-xs text-gray-600 mt-2">
                Price for 1 day
              </p>
            )}
            {type === "custom" && selection.hotel && (
              <p className="text-xs text-gray-600 mt-2">
                Hotel: {hotelDays} {hotelDays === 1 ? 'day' : 'days'} | {selection.flight ? 'Flight' : ''} {selection.car ? 'Car' : ''}: 1 day
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full py-3 rounded bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {pending ? "Booking..." : "Confirm Booking"}
          </button>
        </form>

        {message && (
          <div
            className={`mt-4 text-sm px-4 py-3 rounded ${
              message.includes("success")
                ? "bg-green-100 text-green-700 border border-green-300"
                : "bg-red-100 text-red-700 border border-red-300"
            }`}
          >
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
      <span>{label}</span>
      <input
        {...props}
        className="border border-gray-300 rounded px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </label>
  );
}

function Select({ label, options, ...props }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
      <span>{label}</span>
      <select
        {...props}
        className="border border-gray-300 rounded px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Select {label}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label} {opt.price ? `- ৳${opt.price}` : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
