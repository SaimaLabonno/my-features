import express from "express";
import {
  getSafetyAlerts,
  getSupportedSafetyCountries,
} from "../controller/safety.controller.js";

const router = express.Router();

router.get("/countries", getSupportedSafetyCountries);
router.get("/alerts", getSafetyAlerts);

export default router;
