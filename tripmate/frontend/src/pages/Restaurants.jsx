import { useState, useEffect } from "react";
import { api } from "../api";

export default function Restaurants() {
  const [filters, setFilters] = useState({
    countries: [],
    locations: [],
    cuisines: [],
    budgets: []
  });
  const [selectedFilters, setSelectedFilters] = useState({
    country: "",
    location: "",
    cuisine: "",
    budget: ""
  });
  const [restaurants, setRestaurants] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRecommendations, setShowRecommendations] = useState(false);

  useEffect(() => {
    fetchFilters();
    searchRestaurants();
  }, []);

  useEffect(() => {
    searchRestaurants();
  }, [selectedFilters]);

  const fetchFilters = async () => {
    try {
      const data = await api.getRestaurantFilters();
      setFilters(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const searchRestaurants = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedFilters.country) params.append("country", selectedFilters.country);
      if (selectedFilters.location) params.append("location", selectedFilters.location);
      if (selectedFilters.cuisine) params.append("cuisine", selectedFilters.cuisine);
      if (selectedFilters.budget) params.append("budget", selectedFilters.budget);

      const data = await api.getRestaurants(params.toString());
      setRestaurants(data);
    } catch (error) {
    }
  };

  const fetchRecommendations = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedFilters.country) params.append("country", selectedFilters.country);
      if (selectedFilters.location) params.append("location", selectedFilters.location);
      if (selectedFilters.cuisine) params.append("cuisine", selectedFilters.cuisine);
      if (selectedFilters.budget) params.append("budget", selectedFilters.budget);

      const data = await api.getDishRecommendations(params.toString());
      setRecommendations(data);
      setShowRecommendations(true);
    } catch (error) {
    }
  };

  const handleFilterChange = (key, value) => {
    setSelectedFilters({ ...selectedFilters, [key]: value });
  };

  const clearFilters = () => {
    setSelectedFilters({ country: "", location: "", cuisine: "", budget: "" });
  };

  const availableLocations = filters.locations.filter(
    loc => !selectedFilters.country || loc.country === selectedFilters.country
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{color: '#ffffff'}}>Restaurant Finder</h1>
        <p className="text-gray-600 mb-8" style={{color: '#e5e7eb'}}>Discover restaurants by cuisine and budget</p>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Search Filters</h2>
          <div className="grid md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
              <select
                value={selectedFilters.country}
                onChange={(e) => handleFilterChange("country", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
              >
                <option value="">All Countries</option>
                {filters.countries.map((country) => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <select
                value={selectedFilters.location}
                onChange={(e) => handleFilterChange("location", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
              >
                <option value="">All Locations</option>
                {availableLocations.map((loc) => (
                  <option key={loc.city} value={loc.city}>{loc.city}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine</label>
              <select
                value={selectedFilters.cuisine}
                onChange={(e) => handleFilterChange("cuisine", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
              >
                <option value="">All Cuisines</option>
                {filters.cuisines.map((cuisine) => (
                  <option key={cuisine} value={cuisine}>{cuisine}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Budget</label>
              <select
                value={selectedFilters.budget}
                onChange={(e) => handleFilterChange("budget", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
              >
                <option value="">All Budgets</option>
                {filters.budgets.map((budget) => (
                  <option key={budget} value={budget}>
                    {budget.charAt(0).toUpperCase() + budget.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={clearFilters}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Clear Filters
            </button>
            <button
              onClick={fetchRecommendations}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Get Dish Recommendations
            </button>
          </div>
        </div>

        {/* Dish Recommendations */}
        {showRecommendations && recommendations && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Recommended Dishes</h2>
              <button
                onClick={() => setShowRecommendations(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            {recommendations.dishes.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {recommendations.dishes.map((dish, index) => (
                  <span key={index} className="px-4 py-2 bg-white border border-green-300 rounded-full text-green-700 font-medium">
                    {dish}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No recommendations found for these filters.</p>
            )}
          </div>
        )}

        {/* Restaurants */}
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          {restaurants.length} Restaurant{restaurants.length !== 1 ? 's' : ''} Found
        </h2>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : restaurants.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-600">No restaurants found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((restaurant) => (
              <div key={restaurant.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                <div className="bg-gradient-to-r from-orange-400 to-red-500 h-32 flex items-center justify-center text-white text-5xl">
                  🍽️
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{restaurant.name}</h3>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      <span>{restaurant.city}, {restaurant.country}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                        {restaurant.cuisine}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                        restaurant.budget === 'low' ? 'bg-green-100 text-green-700' :
                        restaurant.budget === 'mid' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {restaurant.budget.toUpperCase()} Budget
                      </span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Recommended Dishes:</h4>
                    <div className="flex flex-wrap gap-1">
                      {restaurant.recommendedDishes.map((dish, index) => (
                        <span key={index} className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                          {dish}
                        </span>
                      ))}
                    </div>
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
