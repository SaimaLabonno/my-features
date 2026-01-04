import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem("userId");
      const data = await api.getUserBookings(userId);
      // Sort bookings by startDate - most recent first
      const sortedBookings = (data || []).sort((a, b) => 
        new Date(b.startDate) - new Date(a.startDate)
      );
      setBookings(sortedBookings);
    } catch (err) {
      alert("Failed to load bookings: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'PAID':
        return 'text-green-600';
      case 'UNPAID':
        return 'text-yellow-600';
      case 'FAILED':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const handlePayment = (bookingId) => {
    navigate(`/payment/${bookingId}`);
  };

  const handleItinerary = (bookingId) => {
    navigate(`/itinerary/${bookingId}`);
  };

  const handleCancel = async (id) => {
    if (confirm("Cancel this booking?")) {
      try {
        await api.cancelBooking(id);
        fetchBookings();
        alert("Booking cancelled");
      } catch (err) {
        alert(err.message || "Failed to cancel");
      }
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{color: '#ffffff'}}>My Bookings</h1>
      <p className="text-gray-600 mb-8" style={{color: '#e5e7eb'}}>Manage your travel bookings</p>

      {bookings.length === 0 && !loading && (
        <div className="bg-white rounded-lg p-12 text-center shadow-md">
          <p className="text-gray-600">No bookings yet</p>
        </div>
      )}

      <div className="space-y-4">
        {bookings.map((booking) => (
          <div key={booking._id} className="bg-white rounded-lg p-6 shadow-md">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {booking.type.toUpperCase()} Booking
                </h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Booking ID: {booking._id}</p>
                  <p>Start Date: {new Date(booking.startDate).toLocaleDateString()}</p>
                  {booking.endDate && <p>End Date: {new Date(booking.endDate).toLocaleDateString()}</p>}
                  <p>Total Price: ৳{booking.totalPrice}</p>
                  <p>Status: <span className={`font-bold ${booking.status === "confirmed" ? "text-green-600" : booking.status === "cancelled" ? "text-red-600" : "text-yellow-600"}`}>{booking.status}</span></p>
                  <p>Payment: <span className={`font-bold ${getPaymentStatusColor(booking.paymentStatus)}`}>{booking.paymentStatus || 'UNPAID'}</span></p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                {booking.type === 'package' && booking.status !== 'cancelled' && (
                  <button
                    onClick={() => handleItinerary(booking._id)}
                    className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    View Itinerary
                  </button>
                )}
                {(booking.paymentStatus === 'UNPAID' || booking.paymentStatus === 'FAILED') && booking.status !== 'cancelled' && (
                  <button
                    onClick={() => handlePayment(booking._id)}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    {booking.paymentStatus === 'FAILED' ? 'Retry Payment' : 'Pay Now'}
                  </button>
                )}
                {booking.status === "confirmed" && (
                  <button
                    onClick={() => handleCancel(booking._id)}
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
