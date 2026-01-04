const SUPPORTED = {
  BDT: { code: "BDT", name: "Bangladeshi Taka" },
  INR: { code: "INR", name: "Indian Rupee" },
  SAR: { code: "SAR", name: "Saudi Riyal" },
  AED: { code: "AED", name: "UAE Dirham" },
};

// 1 BDT = rate
const BDT_RATES = {
  BDT: 1,
  INR: 0.77,
  SAR: 0.034,
  AED: 0.033,
};

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export const getSupportedCurrencies = async (_req, res) => {
  res.status(200).json({
    base: "BDT",
    supported: Object.values(SUPPORTED),
  });
};

export const convertCurrency = async (req, res) => {
  const amount = toNumber(req.query.amount);
  const from = String(req.query.from || "BDT").toUpperCase();
  const to = String(req.query.to || "BDT").toUpperCase();

  if (amount === null) {
    return res.status(400).json({ message: "amount must be a number" });
  }

  if (!SUPPORTED[from] || !SUPPORTED[to]) {
    return res.status(400).json({ message: "Unsupported currency" });
  }

  // Convert from -> BDT -> to
  const fromToBdt = 1 / BDT_RATES[from];
  const amountInBdt = amount * fromToBdt;
  const bdtToTo = BDT_RATES[to];
  const converted = amountInBdt * bdtToTo;

  res.status(200).json({
    amount,
    from,
    to,
    converted: Number(converted.toFixed(2)),
    rate: Number((converted / amount).toFixed(6)),
    source: "static",
    updatedAt: new Date().toISOString(),
  });
};
