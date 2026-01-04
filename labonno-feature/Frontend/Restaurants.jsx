import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../api";
import { SparklesIcon, BuildingStorefrontIcon } from "@heroicons/react/24/outline";

export function Restaurants() {
  const [filters, setFilters] = useState({ budgets: [], cuisines: [], countries: [], locations: [] });
  const [country, setCountry] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [restaurants, setRestaurants] = useState([]);
  const [reco, setReco] = useState({ dishes: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const f = await api.getRestaurantFilters();
        setFilters(f || { budgets: [], cuisines: [], countries: [], locations: [] });
      } catch {
        setFilters({
          budgets: ["low", "mid", "high"],
          cuisines: ["Bangla", "Indian", "Arabic", "Seafood", "Middle Eastern"],
          countries: ["Bangladesh", "India", "Saudi Arabia", "United Arab Emirates"],
          locations: [
            { country: "Bangladesh", city: "Dhaka" },
            { country: "Bangladesh", city: "Sylhet" },
            { country: "Bangladesh", city: "Cox's Bazar" },
            { country: "Bangladesh", city: "Saint Martin" },
            { country: "India", city: "Delhi" },
            { country: "India", city: "Kolkata" },
            { country: "India", city: "Mumbai" },
            { country: "Saudi Arabia", city: "Riyadh" },
            { country: "Saudi Arabia", city: "Jeddah" },
            { country: "United Arab Emirates", city: "Dubai" },
            { country: "United Arab Emirates", city: "Abu Dhabi" },
          ],
        });
      }
    };
    load();
  }, []);

  const availableLocations = (filters.locations || []).filter((l) => (country ? l.country === country : true));

  useEffect(() => {
    // Reset location when switching country to avoid invalid selection.
    setLocation("");
  }, [country]);

  const search = async () => {
    setLoading(true);
    setError("");
    try {
      const [r, d] = await Promise.all([
        api.getRestaurants({
          country: country || undefined,
          location: location || undefined,
          budget: budget || undefined,
          cuisine: cuisine || undefined,
        }),
        api.getDishRecommendations({
          country: country || undefined,
          location: location || undefined,
          budget: budget || undefined,
          cuisine: cuisine || undefined,
        }),
      ]);
      setRestaurants(r || []);
      setReco(d || { dishes: [] });
    } catch (e) {
      setError(e.message || "Failed to load restaurants");
      setRestaurants([]);
      setReco({ dishes: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-display font-semibold text-white mb-2">Restaurants</h1>
        <p className="text-sand/70 mb-8">Filter by budget and cuisine, get dish recommendations</p>

        <div className="glass rounded-2xl border border-white/10 p-6">
          <div className="grid sm:grid-cols-5 gap-4 items-end">
            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>Country</span>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              >
                <option value="">Any</option>
                {filters.countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>Location</span>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              >
                <option value="">Any</option>
                {availableLocations.map((l) => (
                  <option key={`${l.country}-${l.city}`} value={l.city}>
                    {l.city}{country ? "" : `, ${l.country}`}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>Budget</span>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              >
                <option value="">Any</option>
                {filters.budgets.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>Cuisine</span>
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              >
                <option value="">Any</option>
                {filters.cuisines.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>

            <button
              onClick={search}
              disabled={loading}
              className="px-4 py-3 rounded-lg bg-sky text-midnight font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Searching…" : "Search"}
            </button>
          </div>

          {error && (
            <div className="mt-6 text-sm px-4 py-3 rounded-lg bg-red-900/40 text-red-300 border border-red-500/30">
              {error}
            </div>
          )}

          <div className="mt-6 grid md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-2 mb-3">
                <BuildingStorefrontIcon className="h-5 w-5 text-sky" />
                <h2 className="text-lg font-semibold text-white">Matches</h2>
              </div>
              {restaurants.length === 0 ? (
                <p className="text-sand/70 text-sm">No restaurants found for selected filters.</p>
              ) : (
                <div className="space-y-3">
                  {restaurants.map((r) => (
                    <div key={r.id} className="rounded-lg border border-white/10 bg-black/10 p-3">
                      <p className="text-white text-sm font-medium">{r.name}</p>
                      <p className="text-sand/70 text-sm">
                        {r.city}{r.country ? `, ${r.country}` : ""} · {r.cuisine} · {r.budget}
                      </p>
                      <p className="text-sand/80 text-sm mt-2">
                        Recommended: <span className="text-white">{(r.recommendedDishes || []).join(", ")}</span>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-2 mb-3">
                <SparklesIcon className="h-5 w-5 text-blush" />
                <h2 className="text-lg font-semibold text-white">Dish Recommendations</h2>
              </div>
              {reco.dishes?.length ? (
                <div className="flex flex-wrap gap-2">
                  {reco.dishes.map((d) => (
                    <span key={d} className="px-3 py-1 rounded-full bg-sky/20 text-sky border border-sky/30 text-sm">
                      {d}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sand/70 text-sm">No recommendations available.</p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
