import express from "express";
import {
  createSupportTicket,
  getAllSupportTickets,
} from "../controller/support.controller.js";
import { authenticateToken, authorizeRoles } from "../midleware/auth.middleware.js";

const router = express.Router();

router.post("/", createSupportTicket);
router.get("/", authenticateToken, authorizeRoles("admin"), getAllSupportTickets);

export default router;
