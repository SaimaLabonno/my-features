const ALERTS = {
  BD: {
    country: "Bangladesh",
    emergency: {
      police: "999",
      ambulance: "999",
      fire: "999",
    },
    advisories: [
      { level: "info", title: "Weather awareness", detail: "Check local forecasts during monsoon season." },
      { level: "info", title: "Road safety", detail: "Use trusted transport providers and wear seatbelts when available." },
    ],
  },
  IN: {
    country: "India",
    emergency: {
      police: "112",
      ambulance: "112",
      fire: "112",
    },
    advisories: [
      { level: "info", title: "Local regulations", detail: "Carry a copy of your ID and comply with local checks." },
      { level: "info", title: "Heat safety", detail: "Stay hydrated during hot months and avoid midday sun." },
    ],
  },
  SA: {
    country: "Saudi Arabia",
    emergency: {
      police: "999",
      ambulance: "997",
      fire: "998",
    },
    advisories: [
      { level: "info", title: "Cultural etiquette", detail: "Dress modestly and follow local customs in public places." },
      { level: "info", title: "Heat safety", detail: "High temperatures are common; plan outdoor activities accordingly." },
    ],
  },
  AE: {
    country: "United Arab Emirates",
    emergency: {
      police: "999",
      ambulance: "998",
      fire: "997",
    },
    advisories: [
      { level: "info", title: "Heat safety", detail: "Use sun protection and drink water frequently." },
      { level: "info", title: "Local laws", detail: "Respect local laws and avoid prohibited items." },
    ],
  },
};

export const getSafetyAlerts = async (req, res) => {
  const country = String(req.query.country || "BD").toUpperCase();
  const data = ALERTS[country];
  if (!data) {
    return res.status(404).json({ message: "Country not supported" });
  }
  res.status(200).json({
    ...data,
    countryCode: country,
    updatedAt: new Date().toISOString(),
  });
};

export const getSupportedSafetyCountries = async (_req, res) => {
  res.status(200).json(
    Object.keys(ALERTS).map((code) => ({ code, name: ALERTS[code].country }))
  );
};
