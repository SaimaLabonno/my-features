import express from "express";
import {
  getSupportedCurrencies,
  convertCurrency,
} from "../controller/currency.controller.js";

const router = express.Router();

router.get("/supported", getSupportedCurrencies);
router.get("/convert", convertCurrency);

export default router;
