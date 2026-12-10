import { Router } from 'express';
import { GroupMemberController } from '../controllers/group_member.controller.js';

const router = Router();
const c = new GroupMemberController()

router.get('/', c.getAll);
router.get('/:id',c.getOne);
router.post('/', c.create);
router.patch('/:id', c.update);
router.delete('/:id', c.delete);

export default router;