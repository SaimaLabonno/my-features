const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("token");
}

function getUserId() {
  return localStorage.getItem("userId");
}

async function request(path, options = {}) {
  const token = getToken();
  const timeout = options.timeout || 60000;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });
    
    clearTimeout(timeoutId);
    
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      
      if (res.status === 403 || res.status === 401) {
        if (err.message && (err.message.includes('expired') || err.message.includes('Invalid token'))) {
          localStorage.removeItem('token');
          localStorage.removeItem('userId');
          localStorage.removeItem('userType');
          localStorage.removeItem('userName');
          localStorage.removeItem('userEmail');
          window.location.href = '/login?session=expired';
        }
      }
      
      throw new Error(err.message || res.statusText);
    }
    return res.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw error;
  }
}

export const api = {
  signup: (payload) => request(`/users/signup`, { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) => request(`/users/login`, { method: "POST", body: JSON.stringify(payload) }),
  
  getPackages: (params = "") => request(`/travelpackages${params}`),
  getPackage: (id) => request(`/travelpackages/${id}`),
  createPackage: (payload) => request(`/travelpackages`, { method: "POST", body: JSON.stringify(payload) }),
  updatePackage: (id, payload) => request(`/travelpackages/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deletePackage: (id) => request(`/travelpackages/${id}`, { method: "DELETE" }),
  
  getFlights: () => request(`/flights`),
  getFlight: (id) => request(`/flights/${id}`),
  createFlight: (payload) => request(`/flights`, { method: "POST", body: JSON.stringify(payload) }),
  updateFlight: (id, payload) => request(`/flights/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteFlight: (id) => request(`/flights/${id}`, { method: "DELETE" }),
  
  getHotels: () => request(`/hotels`),
  getHotel: (id) => request(`/hotels/${id}`),
  createHotel: (payload) => request(`/hotels`, { method: "POST", body: JSON.stringify(payload) }),
  updateHotel: (id, payload) => request(`/hotels/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteHotel: (id) => request(`/hotels/${id}`, { method: "DELETE" }),
  
  getCars: () => request(`/cars`),
  getCar: (id) => request(`/cars/${id}`),
  createCar: (payload) => request(`/cars`, { method: "POST", body: JSON.stringify(payload) }),
  updateCar: (id, payload) => request(`/cars/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteCar: (id) => request(`/cars/${id}`, { method: "DELETE" }),
  
  createBooking: (payload) => request(`/bookings`, { method: "POST", body: JSON.stringify(payload) }),
  getUserBookings: (userId) => request(`/bookings/user/${userId}`),
  getAllBookings: () => request(`/bookings`),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: "PUT" }),

  simulatePayment: (payload) => request(`/payments/simulate`, { method: "POST", body: JSON.stringify(payload) }),
  getPaymentByBooking: (bookingId) => request(`/payments/booking/${bookingId}`),

  generateItinerary: (payload) => request(`/itineraries/generate`, { method: "POST", body: JSON.stringify(payload) }),
  getItineraryByBooking: (bookingId) => request(`/itineraries/booking/${bookingId}`),
  getAllItineraries: () => request(`/itineraries`),

  addPackageReview: (id, payload) => request(`/travelpackages/${id}/review`, { method: "POST", body: JSON.stringify(payload) }),
  addFlightReview: (id, payload) => request(`/flights/${id}/review`, { method: "POST", body: JSON.stringify(payload) }),
  addHotelReview: (id, payload) => request(`/hotels/${id}/review`, { method: "POST", body: JSON.stringify(payload) }),
  addCarReview: (id, payload) => request(`/cars/${id}/review`, { method: "POST", body: JSON.stringify(payload) }),

  // Wishlist
  getWishlist: (userId) => request(`/users/${userId}/wishlist`),
  addToWishlist: (userId, packageId) => request(`/users/${userId}/wishlist`, { method: "POST", body: JSON.stringify({ packageId }) }),
  removeFromWishlist: (userId, packageId) => request(`/users/${userId}/wishlist`, { method: "DELETE", body: JSON.stringify({ packageId }) }),

  // Safety & Alerts
  getSafetyCountries: () => request(`/safety/countries`),
  getSafetyAlerts: (country) => request(`/safety/alerts?country=${country}`),

  // Restaurants
  getRestaurantFilters: () => request(`/restaurants/filters`),
  getRestaurants: (params) => request(`/restaurants?${params}`),
  getDishRecommendations: (params) => request(`/restaurants/recommendations?${params}`),

  // Currency
  getSupportedCurrencies: () => request(`/currency/supported`),
  convertCurrency: (amount, from, to) => request(`/currency/convert?amount=${amount}&from=${from}&to=${to}`),

  // Support
  createSupportTicket: (payload) => request(`/support`, { method: "POST", body: JSON.stringify(payload) }),
  getAllSupportTickets: () => request(`/support`),
  updateSupportTicketStatus: (id, status) => request(`/support/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) }),

  // Notifications
  getMyNotifications: () => request(`/notifications/me`),
  getUserNotifications: () => request(`/notifications/me`),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: "PUT" }),
  markAllNotificationsRead: () => request(`/notifications/me/read-all`, { method: "PUT" }),
};

export { getToken, getUserId };
