import { Router } from "express";
import { GroupController } from "../controllers/group.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";


const router = Router();
const c = new GroupController();

router.get('/', authenticate, c.getAll);
router.get('/:id', authenticate, c.getOne);
router.get('/:inviteCode', authenticate, c.getByInviteCode);
router.post('/', authenticate, c.create);
router.patch('/:id', authenticate, c.update);
router.delete('/:id', authenticate, c.delete);

export default router;