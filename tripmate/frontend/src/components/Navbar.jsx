import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import { CurrencyConverter } from "./CurrencyConverter";
import { api } from "../api";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showCurrencyConverter, setShowCurrencyConverter] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      // Poll every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      // Listen for notification updates
      const handleUpdate = () => fetchUnreadCount();
      window.addEventListener('notificationsUpdated', handleUpdate);
      return () => {
        clearInterval(interval);
        window.removeEventListener('notificationsUpdated', handleUpdate);
      };
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const notifications = await api.getUserNotifications();
      const unread = notifications.filter(n => !n.read).length;
      setUnreadCount(unread);
    } catch (err) {
      // Silently fail
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="text-2xl font-bold text-blue-600">
              TripMate
            </Link>

            <div className="flex items-center gap-6">
              <Link to="/packages" className="text-gray-700 hover:text-blue-600">Packages</Link>
              <Link to="/flights" className="text-gray-700 hover:text-blue-600">Flights</Link>
              <Link to="/hotels" className="text-gray-700 hover:text-blue-600">Hotels</Link>
              <Link to="/cars" className="text-gray-700 hover:text-blue-600">Cars</Link>
              <Link to="/restaurants" className="text-gray-700 hover:text-blue-600">Restaurants</Link>
              <Link to="/safety" className="text-gray-700 hover:text-blue-600">Safety</Link>
              {user && <Link to="/booking" className="text-gray-700 hover:text-blue-600">Book Now</Link>}
              {user && <Link to="/wishlist" className="text-gray-700 hover:text-blue-600">Wishlist</Link>}
              {user && <Link to="/my-bookings" className="text-gray-700 hover:text-blue-600">My Bookings</Link>}
              {user && <Link to="/notifications" className="text-gray-700 hover:text-blue-600">
                <span className="relative inline-block">
                  🔔
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </span>
              </Link>}
              <Link to="/support" className="text-gray-700 hover:text-blue-600">Support</Link>
              <button
                onClick={() => setShowCurrencyConverter(true)}
                className="text-gray-700 hover:text-blue-600"
                title="Currency Converter"
              >
                💱
              </button>
              {user && user.type === "admin" && <Link to="/admin" className="text-gray-700 hover:text-blue-600">Admin</Link>}
            </div>

            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <span className="text-gray-700">{user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-gray-700 hover:text-blue-600">
                    Login
                  </Link>
                  <Link to="/signup" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {showCurrencyConverter && (
        <CurrencyConverter onClose={() => setShowCurrencyConverter(false)} />
      )}
    </>
  );
}
