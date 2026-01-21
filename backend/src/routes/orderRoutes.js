import { Router } from "express";
import { createOrder, listOrders, updateOrderStatus } from "../controllers/orderController.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/", authRequired, createOrder);
router.get("/", authRequired, listOrders);
router.patch("/:id/status", authRequired, requireRole("admin", "seller"), updateOrderStatus);

export default router;
