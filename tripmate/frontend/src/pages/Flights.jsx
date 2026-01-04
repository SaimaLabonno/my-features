import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export function Flights() {
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFlights = async () => {
      setLoading(true);
      try {
        const data = await api.getFlights();
        setFlights(data || []);
      } finally {
        setLoading(false);
      }
    };
    fetchFlights();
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
      <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{color: '#ffffff'}}>Available Flights</h1>
      <p className="text-gray-600 mb-8" style={{color: '#e5e7eb'}}>Find the perfect flight for your journey</p>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {flights.map((flight) => (
          <div key={flight._id} className="bg-white rounded-lg overflow-hidden shadow-md border">
            {flight.image ? (
              <img src={flight.image} alt={flight.airline} className="h-40 w-full object-cover" />
            ) : (
              <div className="h-40 bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white text-6xl">
                ✈
              </div>
            )}
            
            <div className="p-5">
              <div className="mb-3">
                <h3 className="text-lg font-bold text-gray-900">{flight.airline}</h3>
                <p className="text-sm text-gray-600">{flight.flightNumber}</p>
                {flight.averageRating > 0 && (
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-yellow-500 text-sm">★</span>
                    <span className="text-xs font-semibold text-gray-700">{flight.averageRating.toFixed(1)}</span>
                    <span className="text-xs text-gray-500">({flight.reviews?.length || 0})</span>
                  </div>
                )}
              </div>
            
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex justify-between">
                <span>From:</span>
                <span className="font-medium">{flight.origin}</span>
              </div>
              <div className="flex justify-between">
                <span>To:</span>
                <span className="font-medium">{flight.destination}</span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium">{flight.duration || "N/A"}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">৳{flight.price}</p>
                <p className="text-xs text-gray-600">per person</p>
              </div>
              <button 
                onClick={() => navigate(`/booking?type=flight&flightId=${flight._id}`)}
                className="px-4 py-2 rounded bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
              >
                Book
              </button>
            </div>
            </div>
          </div>
        ))}
      </div>

      {flights.length === 0 && !loading && (
        <div className="text-center py-12 text-gray-600">No flights available</div>
      )}
    </div>
  );
}
