import { Router } from 'express';
import { GroupMemberController } from '../controllers/group_member.controller.js';

const router = Router();
const gm = new GroupMemberController()

router.get('/', gm.getAll);
router.get('/:id',gm.getOne);
router.post('/', gm.create);
router.patch('/:id', gm.update);
router.delete('/:id', gm.delete);

export default router;