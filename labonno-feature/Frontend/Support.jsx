import { useState } from "react";
import { motion } from "framer-motion";
import { api } from "../api";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";

export function Support() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", category: "general", message: "" });
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setPending(true);
    setStatus(null);
    try {
      const res = await api.createSupportTicket(form);
      setStatus({ type: "success", message: res.message || "Submitted", ticketId: res.ticketId });
      setForm({ name: "", email: "", subject: "", category: "general", message: "" });
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Failed to submit" });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-display font-semibold text-white mb-2">Support</h1>
        <p className="text-sand/70 mb-8">Send a help request or complaint</p>

        <div className="glass rounded-2xl border border-white/10 p-6">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>

            <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />

            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              >
                <option value="general">General</option>
                <option value="booking">Booking</option>
                <option value="payment">Payment</option>
                <option value="complaint">Complaint</option>
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>Message</span>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows={5}
                required
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              />
            </label>

            <button
              type="submit"
              disabled={pending}
              className="w-full py-3 rounded-lg bg-sky text-midnight font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {pending ? "Sending…" : "Send"}
            </button>
          </form>

          {status && (
            <div
              className={`mt-4 text-sm px-4 py-3 rounded-lg ${
                status.type === "success"
                  ? "bg-green-900/40 text-green-300 border border-green-500/30"
                  : "bg-red-900/40 text-red-300 border border-red-500/30"
              }`}
            >
              <div className="flex items-center gap-2">
                <ChatBubbleLeftRightIcon className="h-5 w-5" />
                <p className="font-medium">{status.message}</p>
              </div>
              {status.ticketId && <p className="mt-1 text-xs">Ticket ID: {status.ticketId}</p>}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <label className="flex flex-col gap-2 text-sm text-sand/70">
      <span>{label}</span>
      <input
        {...props}
        className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
      />
    </label>
  );
}
