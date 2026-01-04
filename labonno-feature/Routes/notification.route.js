import express from "express";
import {
  getMyNotifications,
  markNotificationRead,
  markAllRead,
} from "../controller/notification.controller.js";
import { authenticateToken } from "../midleware/auth.middleware.js";

const router = express.Router();

router.get("/me", authenticateToken, getMyNotifications);
router.put("/me/read-all", authenticateToken, markAllRead);
router.put("/:id/read", authenticateToken, markNotificationRead);

export default router;
