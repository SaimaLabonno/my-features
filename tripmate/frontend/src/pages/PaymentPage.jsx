import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";

export function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("CARD");
  const [currency, setCurrency] = useState("USD");

  // Auto-switch currency when payment method changes
  useEffect(() => {
    if (paymentMethod === 'BKASH' || paymentMethod === 'NAGAD' || paymentMethod === 'CASH') {
      setCurrency('BDT');
    }
  }, [paymentMethod]);

  useEffect(() => {
    if (!bookingId) {
      navigate("/my-bookings");
      return;
    }
    fetchPaymentInfo();
  }, [bookingId]);

  const fetchPaymentInfo = async () => {
    try {
      const data = await api.getPaymentByBooking(bookingId);
      setBooking(data.data);
    } catch (err) {
      alert(err.message || "Failed to load payment info");
      navigate("/my-bookings");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (forceStatus) => {
    if (!booking) return;

    setProcessing(true);
    try {
      const result = await api.simulatePayment({
        bookingId: booking.bookingId,
        amount: booking.totalPrice || 0,
        method: paymentMethod,
        currency,
        forceStatus,
      });

      if (result.success) {
        const paymentStatus = result.data.payment.status;
        if (paymentStatus === "SUCCESS") {
          alert("Payment successful!");
          navigate("/my-bookings");
        } else {
          alert("Payment failed. Please try again.");
          await fetchPaymentInfo();
        }
      } else {
        alert(result.message || "Payment failed");
      }
    } catch (err) {
      alert(err.message || "Payment failed");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-gray-200 rounded-lg h-96 animate-pulse"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg p-8 shadow-md text-center">
          <p className="text-gray-600">Booking not found</p>
        </div>
      </div>
    );
  }

  const amount = booking.totalPrice || 0;
  const isPaid = booking.paymentStatus === "PAID";

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8" style={{color: '#ffffff'}}>Payment</h1>
      <p className="text-gray-600 mb-8">Complete your booking payment</p>

      <div className="bg-white rounded-lg p-6 shadow-md space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Booking Details</h2>
          <div className="space-y-2 text-sm text-gray-600">
            <p>Booking ID: {booking.bookingId}</p>
            <p>Payment Status: 
              <span className={`ml-2 font-bold ${
                booking.paymentStatus === "PAID" 
                  ? "text-green-600" 
                  : booking.paymentStatus === "FAILED" 
                  ? "text-red-600" 
                  : "text-yellow-600"
              }`}>
                {booking.paymentStatus}
              </span>
            </p>
          </div>
        </div>

        {booking.payment && (
          <div className="border-t pt-4">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Payment Information</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>Transaction Ref: {booking.payment.transactionRef}</p>
              <p>Method: {booking.payment.method}</p>
              <p>Status: {booking.payment.status}</p>
              <p>Message: {booking.payment.message}</p>
            </div>
          </div>
        )}

        {!isPaid && (
          <div className="border-t pt-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Payment Details</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                  <option value="CARD">Credit/Debit Card</option>
                  <option value="BKASH">bKash</option>
                  <option value="NAGAD">Nagad</option>
                  <option value="CASH">Cash</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                  {(paymentMethod === 'BKASH' || paymentMethod === 'NAGAD' || paymentMethod === 'CASH') ? (
                    <option value="BDT">BDT</option>
                  ) : (
                    <>
                      <option value="USD">USD</option>
                      <option value="BDT">BDT</option>
                      <option value="EUR">EUR</option>
                    </>
                  )}
                </select>
              </div>

              <div className="bg-gray-50 p-4 rounded">
                <p className="text-2xl font-bold text-gray-900">
                  Total Amount: {currency} {amount}
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => handlePayment(null)}
                  disabled={processing}
                  className="w-full px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 font-semibold"
                >
                  {processing ? "Processing..." : "Pay Now"}
                </button>
              </div>

              <p className="text-xs text-gray-500 text-center">
                This is a simulated payment system with 80% success rate.
              </p>
            </div>
          </div>
        )}

        {isPaid && (
          <div className="border-t pt-4">
            <div className="bg-green-50 border border-green-200 rounded p-4 text-center">
              <p className="text-green-800 font-semibold">Payment Completed Successfully!</p>
            </div>
            <button
              onClick={() => navigate("/my-bookings")}
              className="w-full mt-4 px-6 py-3 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Back to My Bookings
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
