import { Router } from "express";
import { userController } from "../controllers/user.controller.js";

const router = Router();
const c = new userController();

router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.post('/', c.create);
router.patch('/:id', c.update);
router.delete('/:id', c.delete);

export default router;
