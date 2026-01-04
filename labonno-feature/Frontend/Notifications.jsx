import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../api";
import { BellIcon, CheckIcon } from "@heroicons/react/24/outline";

export function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getMyNotifications();
      setItems(res || []);
    } catch (e) {
      setError(e.message || "Failed to load notifications");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    try {
      await api.markAllNotificationsRead();
      load();
    } catch {}
  };

  const markOne = async (id) => {
    try {
      await api.markNotificationRead(id);
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    } catch {}
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-4xl font-display font-semibold text-white mb-2">Notifications</h1>
            <p className="text-sand/70">Booking confirmations and updates</p>
          </div>
          <button
            onClick={markAll}
            className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sand hover:bg-white/10 transition"
          >
            Mark all read
          </button>
        </div>

        {loading && <p className="text-sand/70">Loading…</p>}
        {error && (
          <div className="mt-4 text-sm px-4 py-3 rounded-lg bg-red-900/40 text-red-300 border border-red-500/30">
            {error}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="glass rounded-2xl p-12 text-center border border-white/10">
            <p className="text-sand/60">No notifications yet</p>
          </div>
        )}

        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n._id}
              className={`glass rounded-2xl p-5 border ${n.read ? "border-white/10" : "border-sky/30"}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <BellIcon className={`h-5 w-5 ${n.read ? "text-sand/50" : "text-sky"}`} />
                    <p className="text-white font-semibold">{n.title}</p>
                  </div>
                  <p className="text-sand/80 mt-2 text-sm">{n.message}</p>
                  <p className="text-xs text-sand/50 mt-2">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                {!n.read && (
                  <button
                    onClick={() => markOne(n._id)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-sky text-midnight font-semibold hover:opacity-90 transition text-sm"
                  >
                    <CheckIcon className="h-4 w-4" />
                    Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
