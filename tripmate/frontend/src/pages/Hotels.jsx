import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export function Hotels() {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchHotels = async () => {
      setLoading(true);
      try {
        const data = await api.getHotels();
        setHotels(data || []);
      } finally {
        setLoading(false);
      }
    };
    fetchHotels();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{color: '#ffffff'}}>Available Hotels</h1>
      <p className="text-gray-600 mb-8" style={{color: '#e5e7eb'}}>Choose from our selection of comfortable accommodations</p>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {hotels.map((hotel) => (
          <div key={hotel._id} className="bg-white rounded-lg overflow-hidden shadow-md border">
            {hotel.image ? (
              <img src={hotel.image} alt={hotel.name} className="h-40 w-full object-cover" />
            ) : (
              <div className="h-40 bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white text-6xl">
                🏨
              </div>
            )}
            
            <div className="p-5">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">{hotel.name}</h3>
                  {hotel.averageRating > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-yellow-500 text-sm">★</span>
                      <span className="text-xs font-semibold text-gray-700">{hotel.averageRating.toFixed(1)}</span>
                      <span className="text-xs text-gray-500">({hotel.reviews?.length || 0})</span>
                    </div>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-3">{hotel.location}</p>
              
              {hotel.amenities && hotel.amenities.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {hotel.amenities.slice(0, 3).map((amenity, i) => (
                    <span key={i} className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                      {amenity}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t">
                <div>
                  <p className="text-2xl font-bold text-gray-900">৳{hotel.pricePerNight}</p>
                  <p className="text-xs text-gray-600">per night</p>
                </div>
                <button 
                  onClick={() => navigate(`/booking?type=hotel&hotelId=${hotel._id}`)}
                  className="px-4 py-2 rounded bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
                >
                  Book
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {hotels.length === 0 && !loading && (
        <div className="text-center py-12 text-gray-600">No hotels available</div>
      )}
    </div>
  );
}
