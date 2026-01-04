import express from "express";
import {
  createSupportTicket,
  getAllSupportTickets,
  updateSupportTicketStatus,
} from "../controller/support.controller.js";
import { authenticateToken, authorizeRoles } from "../midleware/auth.middleware.js";

const router = express.Router();

router.post("/", createSupportTicket);
router.get("/", authenticateToken, authorizeRoles("admin"), getAllSupportTickets);
router.put("/:id/status", authenticateToken, authorizeRoles("admin"), updateSupportTicketStatus);

export default router;
