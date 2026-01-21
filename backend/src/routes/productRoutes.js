import { Router } from "express";
import { approveProduct, createProduct, listProducts, updateProduct } from "../controllers/productController.js";
import { authRequired, requireRole } from "../middleware/auth.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

// Soft-auth to allow public browsing while attaching user context if token exists
const maybeAuth = async (req, _res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user) req.user = user;
  } catch (err) {
    // ignore invalid token for public routes
  }
  next();
};

router.get("/", maybeAuth, listProducts);
router.post("/", authRequired, requireRole("seller", "admin"), createProduct);
router.put("/:id", authRequired, requireRole("seller", "admin"), updateProduct);
router.post("/:id/approve", authRequired, requireRole("admin"), approveProduct);

export default router;
