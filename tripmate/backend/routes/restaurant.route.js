import express from "express";
import {
  getRestaurants,
  getDishRecommendations,
  getRestaurantFilters,
} from "../controller/restaurant.controller.js";

const router = express.Router();

router.get("/filters", getRestaurantFilters);
router.get("/", getRestaurants);
router.get("/recommendations", getDishRecommendations);

export default router;
