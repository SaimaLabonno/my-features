import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../api";
import { CurrencyDollarIcon, ArrowRightIcon } from "@heroicons/react/24/outline";

export function CurrencyConverter() {
  const [supported, setSupported] = useState({ base: "BDT", supported: [] });
  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState("BDT");
  const [to, setTo] = useState("INR");
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getSupportedCurrencies();
        setSupported(res || { base: "BDT", supported: [] });
      } catch {
        setSupported({
          base: "BDT",
          supported: [
            { code: "BDT", name: "Bangladeshi Taka" },
            { code: "INR", name: "Indian Rupee" },
            { code: "SAR", name: "Saudi Riyal" },
            { code: "AED", name: "UAE Dirham" },
          ],
        });
      }
    };
    load();
  }, []);

  const convert = async () => {
    setPending(true);
    setError("");
    try {
      const res = await api.convertCurrency({ amount, from, to });
      setResult(res);
    } catch (e) {
      setError(e.message || "Conversion failed");
      setResult(null);
    } finally {
      setPending(false);
    }
  };

  useEffect(() => {
    convert();
  }, []);

  const list = supported.supported.length
    ? supported.supported
    : [
        { code: "BDT", name: "Bangladeshi Taka" },
        { code: "INR", name: "Indian Rupee" },
        { code: "SAR", name: "Saudi Riyal" },
        { code: "AED", name: "UAE Dirham" },
      ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-display font-semibold text-white mb-2">Currency Converter</h1>
        <p className="text-sand/70 mb-8">View trip prices in BDT, INR, SAR, AED</p>

        <div className="glass rounded-2xl border border-white/10 p-6">
          <div className="grid sm:grid-cols-4 gap-4 items-end">
            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>Amount</span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>From</span>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              >
                {list.map((c) => (
                  <option key={c.code} value={c.code}>{c.code}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm text-sand/70">
              <span>To</span>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sand focus:outline-none focus:ring-2 focus:ring-sky/50"
              >
                {list.map((c) => (
                  <option key={c.code} value={c.code}>{c.code}</option>
                ))}
              </select>
            </label>

            <button
              onClick={convert}
              disabled={pending}
              className="px-4 py-3 rounded-lg bg-sky text-midnight font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {pending ? "Converting…" : "Convert"}
            </button>
          </div>

          {error && (
            <div className="mt-6 text-sm px-4 py-3 rounded-lg bg-red-900/40 text-red-300 border border-red-500/30">
              {error}
            </div>
          )}

          {result && !error && (
            <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-3">
                <CurrencyDollarIcon className="h-6 w-6 text-sky" />
                <p className="text-white text-lg font-semibold">Result</p>
              </div>
              <p className="text-sand/80 mt-3 flex flex-wrap items-center gap-2">
                <span className="text-white font-medium">{result.amount} {result.from}</span>
                <ArrowRightIcon className="h-4 w-4 text-sand/60" />
                <span className="text-white font-medium">{result.converted} {result.to}</span>
              </p>
              <p className="text-xs text-sand/50 mt-2">Rate: {result.rate} · Source: {result.source}</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
