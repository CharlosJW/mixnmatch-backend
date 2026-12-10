import { Router } from "express";
import { TeamMemberController } from "../controllers/team_member.controller.js";

const router = Router();
const c = new TeamMemberController();

router.get("/", c.getAll);
router.get("/:id", c.getOne);
router.post("/", c.create);
router.patch("/:id", c.update);
router.delete("/:id", c.delete);

export default router;