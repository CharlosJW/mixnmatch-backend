import { Router } from "express";
import { userController } from "../controllers/user.controller.js";

const router = Router();
const c = new userController();

router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.get('/', c.create);
router.get('/:id', c.update);
router.get('/:id', c.delete);

export default router;
