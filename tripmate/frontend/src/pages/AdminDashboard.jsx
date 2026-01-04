import { useEffect, useState } from "react";
import { api } from "../api";

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("packages");
  const tabs = ["packages", "flights", "hotels", "cars", "bookings", "support"];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8" style={{color: '#ffffff'}}>Admin Dashboard</h1>
      <p className="text-gray-600 mb-8">Manage all travel resources</p>

      <div className="flex gap-2 bg-white rounded-lg p-2 shadow-md mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-4 py-3 rounded text-sm font-medium ${
              activeTab === tab ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === "packages" && <PackagesPanel />}
      {activeTab === "flights" && <FlightsPanel />}
      {activeTab === "hotels" && <HotelsPanel />}
      {activeTab === "cars" && <CarsPanel />}
      {activeTab === "bookings" && <BookingsPanel />}
      {activeTab === "support" && <SupportPanel />}
    </div>
  );
}

function PackagesPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: "", destination: "", duration: "", price: "", description: "", imageUrl: ""
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await api.getPackages();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        duration: Number(formData.duration),
        price: Number(formData.price),
        images: formData.imageUrl ? [formData.imageUrl] : []
      };
      
      if (editingId) {
        await api.updatePackage(editingId, payload);
        alert("Package updated");
      } else {
        await api.createPackage(payload);
        alert("Package created");
      }
      
      setShowForm(false);
      setEditingId(null);
      setFormData({ title: "", destination: "", duration: "", price: "", description: "", imageUrl: "" });
      setImagePreview("");
      fetchItems();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      title: item.title || "",
      destination: item.destination || "",
      duration: item.duration || "",
      price: item.price || "",
      description: item.description || "",
      imageUrl: item.images?.[0] || ""
    });
    setImagePreview(item.images?.[0] || "");
    setShowForm(true);
  };

  const handleRemoveImage = () => {
    setFormData({...formData, imageUrl: ""});
    setImagePreview("");
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this package?")) {
      try {
        await api.deletePackage(id);
        setItems(items.filter(i => i._id !== id));
        alert("Package deleted");
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const toggleAvailability = async (id, currentStatus) => {
    try {
      await api.updatePackage(id, { available: !currentStatus });
      setItems(items.map(i => i._id === id ? {...i, available: !currentStatus} : i));
      alert("Package availability updated");
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="text-gray-600">Loading...</div>;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Packages</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          {showForm ? "Cancel" : "Add Package"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded space-y-3">
          <h3 className="font-semibold text-gray-900 mb-2">{editingId ? "Edit Package" : "Create Package"}</h3>
          <input type="text" placeholder="Title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Destination" value={formData.destination} onChange={(e) => setFormData({...formData, destination: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="number" placeholder="Duration (days)" value={formData.duration} onChange={(e) => setFormData({...formData, duration: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="number" placeholder="Price" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <textarea placeholder="Description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" rows="3"></textarea>
          <input type="text" placeholder="Image URL" value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <button type="submit" className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">{editingId ? "Update" : "Create"} Package</button>
        </form>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="flex items-center justify-between border-b pb-3">
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.destination} - ৳{item.price}</p>
              <span className={`text-xs px-2 py-1 rounded ${item.available !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {item.available !== false ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(item)} className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600">Edit</button>
              <button onClick={() => toggleAvailability(item._id, item.available !== false)} className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                {item.available !== false ? 'Disable' : 'Enable'}
              </button>
              <button onClick={() => handleDelete(item._id)} className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlightsPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    airline: "", flightNumber: "", origin: "", destination: "", departureTime: "", arrivalTime: "", price: "", availableSeats: "", imageUrl: ""
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await api.getFlights();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        availableSeats: Number(formData.availableSeats),
        image: formData.imageUrl
      };
      
      if (editingId) {
        await api.updateFlight(editingId, payload);
        alert("Flight updated");
      } else {
        await api.createFlight(payload);
        alert("Flight created");
      }
      
      setShowForm(false);
      setEditingId(null);
      setFormData({ airline: "", flightNumber: "", origin: "", destination: "", departureTime: "", arrivalTime: "", price: "", availableSeats: "", imageUrl: "" });
      setImagePreview("");
      fetchItems();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      airline: item.airline || "",
      flightNumber: item.flightNumber || "",
      origin: item.origin || "",
      destination: item.destination || "",
      departureTime: item.departureTime ? new Date(item.departureTime).toISOString().slice(0, 16) : "",
      arrivalTime: item.arrivalTime ? new Date(item.arrivalTime).toISOString().slice(0, 16) : "",
      price: item.price || "",
      availableSeats: item.availableSeats || "",
      imageUrl: item.image || ""
    });
    setImagePreview(item.image || "");
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this flight?")) {
      try {
        await api.deleteFlight(id);
        setItems(items.filter(i => i._id !== id));
        alert("Flight deleted");
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const toggleAvailability = async (id, currentStatus) => {
    try {
      await api.updateFlight(id, { available: !currentStatus });
      setItems(items.map(i => i._id === id ? {...i, available: !currentStatus} : i));
      alert("Flight availability updated");
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="text-gray-600">Loading...</div>;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Flights</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          {showForm ? "Cancel" : "Add Flight"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded space-y-3">
          <h3 className="font-semibold text-gray-900 mb-2">{editingId ? "Edit Flight" : "Create Flight"}</h3>
          <input type="text" placeholder="Airline" value={formData.airline} onChange={(e) => setFormData({...formData, airline: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Flight Number" value={formData.flightNumber} onChange={(e) => setFormData({...formData, flightNumber: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Origin" value={formData.origin} onChange={(e) => setFormData({...formData, origin: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Destination" value={formData.destination} onChange={(e) => setFormData({...formData, destination: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="datetime-local" placeholder="Departure Time" value={formData.departureTime} onChange={(e) => setFormData({...formData, departureTime: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="datetime-local" placeholder="Arrival Time" value={formData.arrivalTime} onChange={(e) => setFormData({...formData, arrivalTime: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="number" placeholder="Price" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="number" placeholder="Available Seats" value={formData.availableSeats} onChange={(e) => setFormData({...formData, availableSeats: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Image URL" value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <button type="submit" className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">{editingId ? "Update" : "Create"} Flight</button>
        </form>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="flex items-center justify-between border-b pb-3">
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{item.airline} {item.flightNumber}</h3>
              <p className="text-sm text-gray-600">{item.origin} → {item.destination} - ৳{item.price}</p>
              <span className={`text-xs px-2 py-1 rounded ${item.available !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {item.available !== false ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(item)} className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600">Edit</button>
              <button onClick={() => toggleAvailability(item._id, item.available !== false)} className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                {item.available !== false ? 'Disable' : 'Enable'}
              </button>
              <button onClick={() => handleDelete(item._id)} className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HotelsPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "", location: "", pricePerNight: "", rating: "", amenities: "", imageUrl: ""
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await api.getHotels();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        pricePerNight: Number(formData.pricePerNight),
        rating: Number(formData.rating),
        amenities: formData.amenities.split(",").map(a => a.trim()),
        image: formData.imageUrl
      };
      
      if (editingId) {
        await api.updateHotel(editingId, payload);
        alert("Hotel updated");
      } else {
        await api.createHotel(payload);
        alert("Hotel created");
      }
      
      setShowForm(false);
      setEditingId(null);
      setFormData({ name: "", location: "", pricePerNight: "", rating: "", amenities: "", imageUrl: "" });
      setImagePreview("");
      fetchItems();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      name: item.name || "",
      location: item.location || "",
      pricePerNight: item.pricePerNight || "",
      rating: item.averageRating || "",
      amenities: item.amenities?.join(", ") || "",
      imageUrl: item.image || ""
    });
    setImagePreview(item.image || "");
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this hotel?")) {
      try {
        await api.deleteHotel(id);
        setItems(items.filter(i => i._id !== id));
        alert("Hotel deleted");
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const toggleAvailability = async (id, currentStatus) => {
    try {
      await api.updateHotel(id, { available: !currentStatus });
      setItems(items.map(i => i._id === id ? {...i, available: !currentStatus} : i));
      alert("Hotel availability updated");
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="text-gray-600">Loading...</div>;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Hotels</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          {showForm ? "Cancel" : "Add Hotel"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded space-y-3">
          <h3 className="font-semibold text-gray-900 mb-2">{editingId ? "Edit Hotel" : "Create Hotel"}</h3>
          <input type="text" placeholder="Hotel Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Location" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="number" placeholder="Price Per Night" value={formData.pricePerNight} onChange={(e) => setFormData({...formData, pricePerNight: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="number" placeholder="Rating (1-5) - Optional" value={formData.rating} onChange={(e) => setFormData({...formData, rating: e.target.value})} min="1" max="5" step="0.1" className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Amenities (comma separated)" value={formData.amenities} onChange={(e) => setFormData({...formData, amenities: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Image URL" value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <button type="submit" className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">{editingId ? "Update" : "Create"} Hotel</button>
        </form>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="flex items-center justify-between border-b pb-3">
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{item.name}</h3>
              <p className="text-sm text-gray-600">{item.location} - ৳{item.pricePerNight}/night</p>
              <span className={`text-xs px-2 py-1 rounded ${item.available !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {item.available !== false ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(item)} className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600">Edit</button>
              <button onClick={() => toggleAvailability(item._id, item.available !== false)} className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                {item.available !== false ? 'Disable' : 'Enable'}
              </button>
              <button onClick={() => handleDelete(item._id)} className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CarsPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    make: "", model: "", year: "", pricePerDay: "", location: "", available: true, imageUrl: ""
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await api.getCars();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        year: Number(formData.year),
        pricePerDay: Number(formData.pricePerDay),
        image: formData.imageUrl
      };
      
      if (editingId) {
        await api.updateCar(editingId, payload);
        alert("Car updated");
      } else {
        await api.createCar(payload);
        alert("Car created");
      }
      
      setShowForm(false);
      setEditingId(null);
      setFormData({ make: "", model: "", year: "", pricePerDay: "", location: "", available: true, imageUrl: "" });
      setImagePreview("");
      fetchItems();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      make: item.make || "",
      model: item.model || "",
      year: item.year || "",
      pricePerDay: item.pricePerDay || "",
      location: item.location || "",
      available: item.available !== false,
      imageUrl: item.image || ""
    });
    setImagePreview(item.image || "");
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this car?")) {
      try {
        await api.deleteCar(id);
        setItems(items.filter(i => i._id !== id));
        alert("Car deleted");
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const toggleAvailability = async (id, currentStatus) => {
    try {
      await api.updateCar(id, { available: !currentStatus });
      setItems(items.map(i => i._id === id ? {...i, available: !currentStatus} : i));
      alert("Car availability updated");
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="text-gray-600">Loading...</div>;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Cars</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          {showForm ? "Cancel" : "Add Car"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded space-y-3">
          <h3 className="font-semibold text-gray-900 mb-2">{editingId ? "Edit Car" : "Create Car"}</h3>
          <input type="text" placeholder="Make" value={formData.make} onChange={(e) => setFormData({...formData, make: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Model" value={formData.model} onChange={(e) => setFormData({...formData, model: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="number" placeholder="Year" value={formData.year} onChange={(e) => setFormData({...formData, year: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="number" placeholder="Price Per Day" value={formData.pricePerDay} onChange={(e) => setFormData({...formData, pricePerDay: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Location" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} required className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <input type="text" placeholder="Image URL" value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900" />
          <button type="submit" className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">{editingId ? "Update" : "Create"} Car</button>
        </form>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="flex items-center justify-between border-b pb-3">
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{item.make} {item.model}</h3>
              <p className="text-sm text-gray-600">{item.location} - ৳{item.pricePerDay}/day</p>
              <span className={`text-xs px-2 py-1 rounded ${item.available !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {item.available !== false ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(item)} className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600">Edit</button>
              <button onClick={() => toggleAvailability(item._id, item.available !== false)} className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                {item.available !== false ? 'Disable' : 'Enable'}
              </button>
              <button onClick={() => handleDelete(item._id)} className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BookingsPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await api.getAllBookings();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (confirm("Cancel this booking?")) {
      try {
        await api.cancelBooking(id);
        alert("Booking cancelled");
        fetchItems();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  if (loading) return <div className="text-gray-600">Loading...</div>;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">All Bookings</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="font-bold text-gray-900">{item.type} Booking</h3>
              <p className="text-sm text-gray-600">ID: {item._id} - ৳{item.totalPrice} - Status: {item.status}</p>
            </div>
            {item.status !== "cancelled" && (
              <button onClick={() => handleCancel(item._id)} className="px-3 py-1 bg-red-500 text-white rounded text-sm">Cancel</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SupportPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await api.getAllSupportTickets();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id) => {
    if (confirm("Mark this ticket as resolved?")) {
      try {
        await api.updateSupportTicketStatus(id, "resolved");
        alert("Ticket resolved");
        fetchItems();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  if (loading) return <div className="text-gray-600">Loading...</div>;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Support Tickets</h2>
      <div className="space-y-4">
        {items.length === 0 ? (
          <p className="text-gray-600">No support tickets yet.</p>
        ) : (
          items.map((item) => (
            <div key={item._id} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-gray-900">{item.subject}</h3>
                  <p className="text-sm text-gray-600">Category: {item.category} - Status: {item.status}</p>
                </div>
                {item.status === "open" && (
                  <button onClick={() => handleResolve(item._id)} className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700">
                    Mark Resolved
                  </button>
                )}
              </div>
              <p className="text-gray-700 mb-2">{item.message}</p>
              <div className="text-sm text-gray-500">
                <p>From: {item.name} ({item.email})</p>
                <p>Submitted: {new Date(item.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
