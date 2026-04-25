import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth";
import { deleteUser, getMe, getUserById, getUsers, updateUser } from "../controllers/users.controller";

const router = Router();

router.get("/me", authenticate, getMe);
router.get("/", authenticate, requireRole("admin"), getUsers);
router.get("/:id", authenticate, requireRole("admin"), getUserById);
router.patch("/:id", authenticate, requireRole("admin"), updateUser);
router.delete("/:id", authenticate, requireRole("admin"), deleteUser);

export default router;
