import { Router } from "express";
import { ActivityController } from "../controllers/activity.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();
const c = new ActivityController();

router.get("/", authenticate, c.getAll);
router.get("/:id", authenticate, c.getOne);
router.post("/", authenticate, c.create);
router.patch("/:id", authenticate, c.update);
router.delete("/:id", authenticate, c.delete);

export default router;