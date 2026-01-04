import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export function Cars() {
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCars = async () => {
      setLoading(true);
      try {
        const data = await api.getCars();
        setCars(data || []);
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{color: '#ffffff'}}>Available Cars</h1>
      <p className="text-gray-600 mb-8" style={{color: '#e5e7eb'}}>Rent a car for your journey</p>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cars.map((car) => (
          <div key={car._id} className="bg-white rounded-lg overflow-hidden shadow-md border">
            {car.image ? (
              <img src={car.image} alt={`${car.make} ${car.model}`} className="h-40 w-full object-cover" />
            ) : (
              <div className="h-40 bg-gradient-to-r from-gray-400 to-gray-600 flex items-center justify-center text-white text-6xl">
                🚗
              </div>
            )}
            
            <div className="p-5">
              <div className="mb-3">
                <h3 className="text-lg font-bold text-gray-900">{car.make} {car.model}</h3>
                <p className="text-sm text-gray-600">{car.year}</p>
                {car.averageRating > 0 && (
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-yellow-500 text-sm">★</span>
                    <span className="text-xs font-semibold text-gray-700">{car.averageRating.toFixed(1)}</span>
                    <span className="text-xs text-gray-500">({car.reviews?.length || 0})</span>
                  </div>
                )}
              </div>
            
            <div className="space-y-2 text-sm text-gray-700 mb-4">
              <div className="flex justify-between">
                <span>Location:</span>
                <span className="font-medium">{car.location}</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className={`font-medium ${car.isAvailable ? "text-green-600" : "text-red-600"}`}>
                  {car.isAvailable ? "Available" : "Rented"}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">৳{car.pricePerDay}</p>
                <p className="text-xs text-gray-600">per day</p>
              </div>
              <button
                onClick={() => car.isAvailable && navigate(`/booking?type=car&carId=${car._id}`)}
                disabled={!car.isAvailable}
                className="px-4 py-2 rounded bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {car.isAvailable ? "Book" : "Unavailable"}
              </button>
            </div>
            </div>
          </div>
        ))}
      </div>

      {cars.length === 0 && !loading && (
        <div className="text-center py-12 text-gray-600">No cars available</div>
      )}
    </div>
  );
}
