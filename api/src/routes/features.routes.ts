import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth";
import {
  getApprovedFeatures,
  getPendingFeatures,
  getMyFeatures,
  getFeatureById,
  createFeature,
  reviewFeature,
  deleteFeature,
  getStats,
} from "../controllers/features.controller";

const router = Router();

router.get("/stats",   getStats);
router.get("/",        getApprovedFeatures);
router.get("/pending", authenticate, requireRole("admin"), getPendingFeatures);
router.get("/mine",    authenticate, getMyFeatures);
router.get("/:id",     getFeatureById);
router.post("/",       authenticate, createFeature);
router.patch("/:id/review", authenticate, requireRole("admin"), reviewFeature);
router.delete("/:id",  authenticate, requireRole("admin"), deleteFeature);

export default router;
