import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api, getUserId } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchWishlist();
  }, [user, navigate]);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const userId = getUserId();
      const data = await api.getWishlist(userId);
      setWishlist(data);
    } catch (error) {
      setMessage(error.message || "Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (packageId) => {
    try {
      const userId = getUserId();
      await api.removeFromWishlist(userId, packageId);
      setWishlist(wishlist.filter(pkg => pkg._id !== packageId));
      setMessage("Removed from wishlist");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.message || "Failed to remove from wishlist");
    }
  };

  const handleViewDetails = (packageId) => {
    navigate(`/packages/${packageId}`);
  };

  const handleBookNow = (packageId) => {
    navigate(`/booking?type=package&packageId=${packageId}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl text-gray-600">Loading wishlist...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{color: '#ffffff'}}>My Wishlist</h1>
        <p className="text-gray-600 mb-8" style={{color: '#e5e7eb'}}>Your saved travel packages</p>

        {message && (
          <div className={`mb-4 p-4 rounded-lg ${
            message.includes("Failed") || message.includes("Error")
              ? "bg-red-100 text-red-700 border border-red-300"
              : "bg-green-100 text-green-700 border border-green-300"
          }`}>
            {message}
          </div>
        )}

        {wishlist.length === 0 ? (
          <div className="text-center py-16">
            <svg
              className="mx-auto h-24 w-24 text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-600 mb-6">Start exploring packages and save your favorites!</p>
            <button
              onClick={() => navigate("/packages")}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Packages
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((pkg) => (
              <div key={pkg._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="relative">
                  {pkg.images && pkg.images[0] && (
                    <img
                      src={pkg.images[0]}
                      alt={pkg.name}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  {pkg.discount > 0 && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      {pkg.discount}% OFF
                    </div>
                  )}
                  <button
                    onClick={() => handleRemove(pkg._id)}
                    className="absolute top-2 left-2 bg-white p-2 rounded-full shadow-lg hover:bg-red-50 transition-colors"
                    title="Remove from wishlist"
                  >
                    <svg
                      className="w-6 h-6 text-red-500"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </button>
                </div>
                
                <div className="p-4">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{pkg.name}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{pkg.description}</p>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-sm text-gray-600">{pkg.location}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm text-gray-600">{pkg.duration} days</span>
                  </div>

                  <div className="flex items-baseline gap-2 mb-4">
                    {pkg.discount > 0 ? (
                      <>
                        <span className="text-2xl font-bold text-blue-600">৳{pkg.discountedPrice}</span>
                        <span className="text-lg text-gray-500 line-through">৳{pkg.price}</span>
                      </>
                    ) : (
                      <span className="text-2xl font-bold text-blue-600">৳{pkg.price}</span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewDetails(pkg._id)}
                      className="flex-1 px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleBookNow(pkg._id)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
