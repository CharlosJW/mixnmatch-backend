import { Router } from "express";
import { GroupController } from "../controllers/group.controller.js";


const router = Router();
const c = new GroupController();

router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.get('/:inviteCode', c.getByInviteCode);
router.post('/', c.create);
router.patch('/:id', c.update);
router.delete('/:id', c.delete);

export default router;