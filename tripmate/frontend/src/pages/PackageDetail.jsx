import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, getUserId } from "../api";
import { Reviews } from "../components/Reviews";
import { useAuth } from "../context/AuthContext";

export function PackageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState("");

  useEffect(() => {
    fetchPackage();
  }, [id]);

  const fetchPackage = async () => {
    try {
      const data = await api.getPackage(id);
      setPkg(data);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (reviewData) => {
    await api.addPackageReview(id, reviewData);
    fetchPackage();
  };

  const toggleWishlist = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      const userId = getUserId();
      if (inWishlist) {
        await api.removeFromWishlist(userId, id);
        setInWishlist(false);
        setWishlistMessage("Removed from wishlist");
      } else {
        await api.addToWishlist(userId, id);
        setInWishlist(true);
        setWishlistMessage("Added to wishlist");
      }
      setTimeout(() => setWishlistMessage(""), 2000);
    } catch (error) {
      setWishlistMessage(error.message || "Failed to update wishlist");
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="bg-gray-200 rounded h-96 animate-pulse" />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="bg-white rounded p-12 text-center shadow-lg">
          <p className="text-gray-600">Package not found</p>
          <button onClick={() => navigate("/packages")} className="mt-4 px-6 py-2 rounded bg-blue-600 text-white font-bold">
            Back to Packages
          </button>
        </div>
      </div>
    );
  }

  const displayPrice = pkg.isBonusDeal && pkg.discountedPrice ? pkg.discountedPrice : pkg.price;
  const hasDiscount = pkg.isBonusDeal && pkg.discountedPrice && pkg.discountedPrice < pkg.price;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate("/packages")} 
        className="mb-6 px-4 py-2 rounded bg-gray-200 text-gray-900 hover:bg-gray-300"
      >
        ← Back to Packages
      </button>

      <div className="bg-white rounded-lg overflow-hidden shadow-lg">
        <div className="h-80 bg-gradient-to-r from-blue-400 to-blue-600 relative">
          {pkg.isBonusDeal && (
            <div className="absolute top-4 right-4 px-4 py-2 rounded-full bg-red-500 text-white font-bold">
              Bonus Deal
            </div>
          )}
          {user && (
            <button
              onClick={toggleWishlist}
              className="absolute top-4 left-4 bg-white p-3 rounded-full shadow-lg hover:scale-110 transition-transform"
              title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            >
              <svg
                className="w-7 h-7"
                fill={inWishlist ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={inWishlist ? 0 : 2}
                viewBox="0 0 24 24"
                style={{ color: inWishlist ? "#ef4444" : "#6b7280" }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </button>
          )}
        </div>

        {wishlistMessage && (
          <div className="bg-blue-100 border border-blue-300 text-blue-800 px-4 py-3 rounded-lg m-4">
            {wishlistMessage}
          </div>
        )}

        <div className="p-8">
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{pkg.title}</h1>
            <div className="flex items-center gap-2 text-gray-600">
              <span>📍</span>
              <span>{pkg.destination}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 mb-8 pb-8 border-b">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-4xl font-bold text-gray-900">৳{displayPrice.toLocaleString()}</span>
                {hasDiscount && (
                  <span className="text-xl text-gray-400 line-through">৳{pkg.price.toLocaleString()}</span>
                )}
              </div>
              <p className="text-sm text-gray-600 mt-1">per person</p>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <span>🕒</span>
              <span>{pkg.duration} Days</span>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">About This Package</h2>
            <p className="text-gray-700 leading-relaxed">{pkg.description}</p>
          </div>

          {pkg.activities && pkg.activities.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Activities</h2>
              <div className="flex flex-wrap gap-3">
                {pkg.activities.map((activity, i) => (
                  <span key={i} className="px-4 py-2 rounded-full bg-blue-100 text-blue-700 border border-blue-300">
                    {activity}
                  </span>
                ))}
              </div>
            </div>
          )}

          {pkg.itinerary && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Itinerary</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{pkg.itinerary}</p>
            </div>
          )}

          {pkg.inclusions && pkg.inclusions.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">What's Included</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {pkg.inclusions.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-gray-700">
                    <span className="text-green-600">✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => navigate(`/booking?type=package&packageId=${pkg._id}`)}
            className="w-full py-4 rounded bg-blue-600 text-white text-lg font-bold hover:bg-blue-700"
          >
            Book This Package
          </button>

          <Reviews
            reviews={pkg.reviews || []}
            averageRating={pkg.averageRating || 0}
            onSubmitReview={handleSubmitReview}
          />
        </div>
      </div>
    </div>
  );
}
