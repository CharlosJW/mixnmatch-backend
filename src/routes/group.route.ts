import { Router } from "express";
import { GroupController } from "../controllers/group.controller.js";


const router = Router();
const g = new GroupController();

router.get('/', g.getAll);
router.get('/:id', g.getOne);
router.get('/:inviteCode', g.getByInviteCode);
router.post('/', g.create);
router.patch('/:id', g.update);
router.delete('/:id', g.delete);

export default router;