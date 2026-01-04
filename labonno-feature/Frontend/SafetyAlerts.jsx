import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../api";
import { ShieldExclamationIcon, PhoneIcon, MapPinIcon } from "@heroicons/react/24/outline";

export function SafetyAlerts() {
  const [countries, setCountries] = useState([]);
  const [country, setCountry] = useState("BD");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const res = await api.getSafetyCountries();
        setCountries(res || []);
      } catch {
        setCountries([]);
      }
    };
    loadCountries();
  }, []);

  useEffect(() => {
    const loadAlerts = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.getSafetyAlerts(country);
        setData(res);
      } catch (e) {
        setError(e.message || "Failed to load alerts");
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    loadAlerts();
  }, [country]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-display font-semibold text-white mb-2">Travel Safety Alerts</h1>
        <p className="text-sand/70 mb-8">Emergency contacts and local advisories</p>

        <div className="glass rounded-2xl border border-white/10 p-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-end justify-between">
            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>Select Country</span>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              >
                {(countries.length ? countries : [{ code: "BD", name: "Bangladesh" }]).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </label>

            {data?.updatedAt && (
              <p className="text-xs text-sand/50">Updated: {new Date(data.updatedAt).toLocaleString()}</p>
            )}
          </div>

          {loading && <p className="mt-6 text-sand/70">Loading…</p>}
          {error && (
            <div className="mt-6 text-sm px-4 py-3 rounded-lg bg-red-900/40 text-red-300 border border-red-500/30">
              {error}
            </div>
          )}

          {data && !loading && !error && (
            <div className="mt-6 grid md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <PhoneIcon className="h-5 w-5 text-sky" />
                  <h2 className="text-lg font-semibold text-white">Emergency Contacts</h2>
                </div>
                <div className="space-y-2 text-sand/80 text-sm">
                  <p>Police: <span className="text-white">{data.emergency?.police || "—"}</span></p>
                  <p>Ambulance: <span className="text-white">{data.emergency?.ambulance || "—"}</span></p>
                  <p>Fire: <span className="text-white">{data.emergency?.fire || "—"}</span></p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldExclamationIcon className="h-5 w-5 text-blush" />
                  <h2 className="text-lg font-semibold text-white">Advisories</h2>
                </div>
                <div className="space-y-3">
                  {(data.advisories || []).map((a, idx) => (
                    <div key={idx} className="rounded-lg border border-white/10 bg-black/10 p-3">
                      <p className="text-white text-sm font-medium flex items-center gap-2">
                        <MapPinIcon className="h-4 w-4 text-sand/60" />
                        {a.title}
                      </p>
                      <p className="text-sand/80 text-sm mt-1">{a.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
