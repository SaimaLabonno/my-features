import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, getUserId } from "../api";
import { useAuth } from "../context/AuthContext";

export function ItineraryPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [itinerary, setItinerary] = useState(null);
  const [booking, setBooking] = useState(null);
  const [preferences, setPreferences] = useState({
    pace: "BALANCED",
    interests: [],
    budgetLevel: "MID"
  });

  const interestOptions = ["NATURE", "CULTURE", "FOOD", "ADVENTURE"];

  useEffect(() => {
    fetchItinerary();
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      const userId = getUserId();
      const bookings = await api.getUserBookings(userId);
      const found = bookings.find(b => b._id === bookingId);
      setBooking(found);
    } catch (err) {
    }
  };

  const fetchItinerary = async () => {
    setLoading(true);
    try {
      const response = await api.getItineraryByBooking(bookingId);
      if (response.success) {
        const itineraryData = response.data;
        if (itineraryData.bookingId && typeof itineraryData.bookingId === 'object') {
          itineraryData.bookingId = itineraryData.bookingId._id || itineraryData.bookingId;
        }
        setItinerary(itineraryData);
        if (itineraryData.preferences) {
          setPreferences(itineraryData.preferences);
        }
      }
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!user) {
      alert("Please log in");
      return;
    }

    const userEmail = user.email || localStorage.getItem("userEmail") || "user@example.com";
    const userName = user.name || localStorage.getItem("userName") || "User";

    setGenerating(true);
    try {
      const payload = {
        bookingId,
        userName,
        userEmail,
        preferences
      };

      const response = await api.generateItinerary(payload);
      
      if (response.success) {
        setItinerary(response.data);
        if (response.data.preferences) {
          setPreferences(response.data.preferences);
        }
        alert("Itinerary generated successfully!");
      } else {
        throw new Error(response.message || "Failed to generate itinerary");
      }
    } catch (err) {
      let errorMessage = err.message || "Failed to generate itinerary";
      if (errorMessage.includes('timed out')) {
        errorMessage = "Request is taking too long. The server might be busy. Please try again.";
      }
      alert(errorMessage);
    } finally {
      setGenerating(false);
    }
  };

  const toggleInterest = (interest) => {
    setPreferences(prev => {
      const interests = prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests };
    });
  };

  const getActivityTypeColor = (type) => {
    const colors = {
      FOOD: "bg-orange-100 text-orange-700",
      SIGHTSEEING: "bg-blue-100 text-blue-700",
      NATURE: "bg-green-100 text-green-700",
      CULTURE: "bg-purple-100 text-purple-700",
      ADVENTURE: "bg-red-100 text-red-700",
      RELAX: "bg-gray-100 text-gray-700",
      GENERAL: "bg-gray-100 text-gray-700"
    };
    return colors[type] || colors.GENERAL;
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-gray-900" style={{color: '#ffffff'}}>Travel Itinerary</h1>
        <button
          onClick={() => navigate("/my-bookings")}
          className="px-4 py-2 text-gray-600 hover:text-gray-900"
        >
          ← Back to Bookings
        </button>
      </div>

      {!itinerary && (
        <div className="bg-white rounded-lg p-8 shadow-md mb-8">
          <h2 className="text-2xl font-bold mb-6">Generate Your Personalized Itinerary</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Travel Pace</label>
              <div className="flex gap-4">
                {["RELAXED", "BALANCED", "FAST"].map(pace => (
                  <button
                    key={pace}
                    onClick={() => setPreferences(prev => ({ ...prev, pace }))}
                    className={`px-6 py-3 rounded-lg font-medium transition ${
                      preferences.pace === pace
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {pace}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Interests</label>
              <div className="flex flex-wrap gap-3">
                {interestOptions.map(interest => (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      preferences.interests.includes(interest)
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Budget Level</label>
              <div className="flex gap-4">
                {["LOW", "MID", "HIGH"].map(level => (
                  <button
                    key={level}
                    onClick={() => setPreferences(prev => ({ ...prev, budgetLevel: level }))}
                    className={`px-6 py-3 rounded-lg font-medium transition ${
                      preferences.budgetLevel === level
                        ? "bg-purple-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full mt-6 px-6 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {generating ? "Generating..." : "Generate Itinerary"}
            </button>
          </div>
        </div>
      )}

      {itinerary && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Your Itinerary</h2>
                <p className="text-gray-600 mt-1">
                  {itinerary.days?.length || 0} days · {preferences?.pace || 'BALANCED'} pace · Budget: {preferences?.budgetLevel || 'MID'}
                </p>
              </div>
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
              >
                Regenerate
              </button>
            </div>

            {preferences?.interests?.length > 0 && (
              <div className="flex gap-2 mt-4">
                <span className="text-sm text-gray-600">Interests:</span>
                {preferences.interests.map(interest => (
                  <span key={interest} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    {interest}
                  </span>
                ))}
              </div>
            )}
          </div>

          {itinerary.days && Array.isArray(itinerary.days) && itinerary.days.map((day) => (
            <div key={day.dayNumber || day._id} className="bg-white rounded-lg p-6 shadow-md">
              <div className="border-l-4 border-blue-600 pl-4 mb-4">
                <h3 className="text-2xl font-bold text-gray-900">{day.title || `Day ${day.dayNumber}`}</h3>
                <p className="text-gray-600">{day.date ? new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''}</p>
              </div>

              <div className="space-y-4">
                {day.items && Array.isArray(day.items) && day.items.map((item, idx) => (
                  <div key={idx} className="flex gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold">
                        {item.time}
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900 font-medium">{item.activity}</p>
                      <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${getActivityTypeColor(item.type)}`}>
                        {item.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
