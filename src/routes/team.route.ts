import { Router } from "express";
import { TeamController } from "../controllers/team.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();
const c = new TeamController();

router.get("/", authenticate, c.getAll);
router.get("/:id", authenticate, c.getOne);
router.post("/", authenticate, c.create);
router.patch("/:id", authenticate, c.update);
router.delete("/:id", authenticate, c.delete);

export default router;