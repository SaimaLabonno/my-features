const RESTAURANTS = [
  // Bangladesh
  {
    id: "bd-dhaka-bangla-low-1",
    country: "Bangladesh",
    city: "Dhaka",
    name: "Pitha Ghor",
    cuisine: "Bangla",
    budget: "low",
    recommendedDishes: ["Bhapa Pitha", "Chitoi Pitha", "Patishapta"],
  },
  {
    id: "bd-dhaka-bangla-mid-1",
    country: "Bangladesh",
    city: "Dhaka",
    name: "Kacchi House",
    cuisine: "Bangla",
    budget: "mid",
    recommendedDishes: ["Kacchi Biriyani", "Borhani", "Jali Kabab"],
  },
  {
    id: "bd-sylhet-bangla-mid-1",
    country: "Bangladesh",
    city: "Sylhet",
    name: "Tea Garden Bistro",
    cuisine: "Bangla",
    budget: "mid",
    recommendedDishes: ["Beef Bhuna", "Shatkora Chicken", "Milk Tea"],
  },
  {
    id: "bd-coxsbazar-seafood-mid-1",
    country: "Bangladesh",
    city: "Cox's Bazar",
    name: "Sea Breeze Kitchen",
    cuisine: "Seafood",
    budget: "mid",
    recommendedDishes: ["Grilled Fish", "Prawn Masala", "Fish Fry"],
  },
  {
    id: "bd-saintmartin-seafood-high-1",
    country: "Bangladesh",
    city: "Saint Martin",
    name: "Coral Reef Dine",
    cuisine: "Seafood",
    budget: "high",
    recommendedDishes: ["Lobster", "Crab Curry", "Coconut Shrimp"],
  },

  // India
  {
    id: "in-delhi-indian-low-1",
    country: "India",
    city: "Delhi",
    name: "Chaat Corner",
    cuisine: "Indian",
    budget: "low",
    recommendedDishes: ["Pani Puri", "Chole Bhature", "Aloo Tikki"],
  },
  {
    id: "in-kolkata-indian-mid-1",
    country: "India",
    city: "Kolkata",
    name: "Bengal Spice",
    cuisine: "Indian",
    budget: "mid",
    recommendedDishes: ["Fish Curry", "Mishti Doi", "Kathi Roll"],
  },
  {
    id: "in-mumbai-indian-high-1",
    country: "India",
    city: "Mumbai",
    name: "Coastal Masala",
    cuisine: "Indian",
    budget: "high",
    recommendedDishes: ["Butter Chicken", "Tandoori Platter", "Kulfi"],
  },

  // Saudi Arabia
  {
    id: "sa-riyadh-arabic-mid-1",
    country: "Saudi Arabia",
    city: "Riyadh",
    name: "Najd Kitchen",
    cuisine: "Arabic",
    budget: "mid",
    recommendedDishes: ["Kabsa", "Mandi", "Arabic Coffee"],
  },
  {
    id: "sa-jeddah-middleeastern-high-1",
    country: "Saudi Arabia",
    city: "Jeddah",
    name: "Red Sea Grill",
    cuisine: "Middle Eastern",
    budget: "high",
    recommendedDishes: ["Mixed Grill", "Hummus", "Kunafa"],
  },

  // UAE
  {
    id: "ae-dubai-arabic-high-1",
    country: "United Arab Emirates",
    city: "Dubai",
    name: "Desert Pearl",
    cuisine: "Arabic",
    budget: "high",
    recommendedDishes: ["Lamb Ouzi", "Grilled Hammour", "Umm Ali"],
  },
  {
    id: "ae-abudhabi-middleeastern-mid-1",
    country: "United Arab Emirates",
    city: "Abu Dhabi",
    name: "Oasis Table",
    cuisine: "Middle Eastern",
    budget: "mid",
    recommendedDishes: ["Shawarma", "Fattoush", "Baklava"],
  },
];

const normalize = (v) => String(v || "").trim().toLowerCase();

export const getRestaurants = async (req, res) => {
  const country = normalize(req.query.country);
  const location = normalize(req.query.location);
  const budget = normalize(req.query.budget);
  const cuisine = normalize(req.query.cuisine);

  const results = RESTAURANTS.filter((r) => {
    const okCountry = country ? normalize(r.country) === country : true;
    const okLocation = location ? normalize(r.city) === location : true;
    const okBudget = budget ? normalize(r.budget) === budget : true;
    const okCuisine = cuisine ? normalize(r.cuisine) === cuisine : true;
    return okCountry && okLocation && okBudget && okCuisine;
  });

  res.status(200).json(results);
};

export const getDishRecommendations = async (req, res) => {
  const country = normalize(req.query.country);
  const location = normalize(req.query.location);
  const budget = normalize(req.query.budget);
  const cuisine = normalize(req.query.cuisine);

  const matched = RESTAURANTS.filter((r) => {
    const okCountry = country ? normalize(r.country) === country : true;
    const okLocation = location ? normalize(r.city) === location : true;
    const okBudget = budget ? normalize(r.budget) === budget : true;
    const okCuisine = cuisine ? normalize(r.cuisine) === cuisine : true;
    return okCountry && okLocation && okBudget && okCuisine;
  });

  const dishes = Array.from(
    new Set(matched.flatMap((r) => r.recommendedDishes || []))
  );

  res.status(200).json({
    country: country || null,
    location: location || null,
    budget: budget || null,
    cuisine: cuisine || null,
    dishes,
  });
};

export const getRestaurantFilters = async (_req, res) => {
  const countries = Array.from(new Set(RESTAURANTS.map((r) => r.country))).sort();
  const cuisines = Array.from(new Set(RESTAURANTS.map((r) => r.cuisine))).sort();
  const locations = Array.from(
    new Map(
      RESTAURANTS.map((r) => [`${r.country}__${r.city}`, { country: r.country, city: r.city }])
    ).values()
  ).sort((a, b) => (a.country + a.city).localeCompare(b.country + b.city));

  res.status(200).json({
    budgets: ["low", "mid", "high"],
    cuisines,
    countries,
    locations,
  });
};
