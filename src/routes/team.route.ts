import { Router } from "express";
import { TeamController } from "../controllers/team.controller.js";

const router = Router();
const c = new TeamController();

router.get("/", c.getAll);
router.get("/:id", c.getOne);
router.post("/", c.create);
router.patch("/:id", c.update);
router.delete("/:id", c.delete);

export default router;