import { useEffect, useState } from "react";
import { api } from "../api";
import { PackageFilters } from "../components/PackageFilters";
import { PackageGrid } from "../components/PackageGrid";
import { Hero } from "../components/Hero";
import { InventoryQuickLook } from "../components/InventoryQuickLook";

export function Home() {
  const [packages, setPackages] = useState([]);
  const [flights, setFlights] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ destination: "", maxPrice: "", minDuration: "", maxDuration: "", isBonusDeal: false });

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const query = buildQuery(filters);
      const [pkgData, flightData, hotelData, carData] = await Promise.all([
        api.getPackages(query),
        api.getFlights(),
        api.getHotels(),
        api.getCars(),
      ]);
      setPackages(pkgData || []);
      setFlights(flightData || []);
      setHotels(hotelData || []);
      setCars(carData || []);
    } catch (err) {
      setError(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div>
      <Hero onRefresh={fetchData} loading={loading} />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <PackageFilters filters={filters} setFilters={setFilters} onApply={() => fetchData()} />
        {error && (
          <div className="mt-4 p-4 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}
        <PackageGrid packages={packages} loading={loading} />
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-8">
        <InventoryQuickLook flights={flights} hotels={hotels} cars={cars} />
      </div>
    </div>
  );
}

function buildQuery(filters) {
  const params = new URLSearchParams();
  if (filters.destination) params.append("destination", filters.destination);
  if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
  if (filters.minDuration) params.append("minDuration", filters.minDuration);
  if (filters.maxDuration) params.append("maxDuration", filters.maxDuration);
  if (filters.isBonusDeal) params.append("isBonusDeal", "true");
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
