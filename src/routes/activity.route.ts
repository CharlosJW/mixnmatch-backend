import { Router } from "express";
import { ActivityController } from "../controllers/activity.controller.js";

const router = Router();
const c = new ActivityController();

router.get("/", c.getAll);
router.get("/:id", c.getOne);
router.post("/", c.create);
router.patch("/:id", c.update);
router.delete("/:id", c.delete);

export default router;