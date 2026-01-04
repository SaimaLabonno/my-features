import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { api, getUserId } from "../api";
import { useAuth } from "../context/AuthContext";

export function PackageGrid({ packages, loading }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState(new Set());
  const [message, setMessage] = useState("");

  const toggleWishlist = async (e, packageId) => {
    e.stopPropagation();
    
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      const userId = getUserId();
      const isInWishlist = wishlistItems.has(packageId);
      
      if (isInWishlist) {
        await api.removeFromWishlist(userId, packageId);
        setWishlistItems(prev => {
          const newSet = new Set(prev);
          newSet.delete(packageId);
          return newSet;
        });
        setMessage("Removed from wishlist");
      } else {
        await api.addToWishlist(userId, packageId);
        setWishlistItems(prev => new Set(prev).add(packageId));
        setMessage("Added to wishlist");
      }
      
      setTimeout(() => setMessage(""), 2000);
    } catch (error) {
      setMessage(error.message || "Failed to update wishlist");
    }
  };
  
  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-48 bg-gray-200 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <>
      {message && (
        <div className="fixed top-20 right-4 z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-4 animate-fade-in">
          <p className="text-sm font-medium text-gray-900">{message}</p>
        </div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
        {packages.map((pkg) => (
          <div key={pkg._id} className="bg-white rounded-lg overflow-hidden shadow-md border relative">
            <button
              onClick={(e) => toggleWishlist(e, pkg._id)}
              className="absolute top-2 right-2 z-10 bg-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform"
              title={wishlistItems.has(pkg._id) ? "Remove from wishlist" : "Add to wishlist"}
            >
              <svg
                className="w-6 h-6"
                fill={wishlistItems.has(pkg._id) ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={wishlistItems.has(pkg._id) ? 0 : 2}
                viewBox="0 0 24 24"
                style={{ color: wishlistItems.has(pkg._id) ? "#ef4444" : "#6b7280" }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </button>
            {pkg.images && pkg.images.length > 0 ? (
              <img src={pkg.images[0]} alt={pkg.title} className="h-40 w-full object-cover" />
            ) : (
              <div className="h-40 bg-gradient-to-r from-purple-400 to-pink-600 flex items-center justify-center text-white text-6xl">
                🌍
              </div>
            )}
          
          <div className="p-5">
            <div className="mb-3">
              <h3 className="text-lg font-bold text-gray-900">{pkg.title}</h3>
              <p className="text-sm text-gray-600">{pkg.destination}</p>
              {pkg.averageRating > 0 && (
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-yellow-500">★</span>
                  <span className="text-sm font-semibold text-gray-700">{pkg.averageRating.toFixed(1)}</span>
                  <span className="text-xs text-gray-500">({pkg.reviews?.length || 0})</span>
                </div>
              )}
            </div>
            <p className="text-sm text-gray-700">{pkg.description || "Travel package"}</p>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-gray-900 text-lg font-bold">৳{(pkg.discountedPrice || pkg.price).toLocaleString()}</p>
                <p className="text-gray-600 text-sm">{pkg.duration} days</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => navigate(`/packages/${pkg._id}`)}
                  className="px-3 py-2 rounded bg-gray-200 text-gray-900 text-sm font-medium hover:bg-gray-300"
                >
                  View
                </button>
                <button 
                  onClick={() => navigate(`/booking?packageId=${pkg._id}`)}
                  className="px-3 py-2 rounded bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
                >
                  Book
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
    </>
  );
}
