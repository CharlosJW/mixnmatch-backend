import { Router } from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();
const c = new AuthController();

router.post("/signup", c.signup);
router.post("/login", c.login);
router.get("/me", authenticate, c.me);

export default router;