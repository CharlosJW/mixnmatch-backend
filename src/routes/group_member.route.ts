import { Router } from 'express';
import { GroupMemberController } from '../controllers/group_member.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
const c = new GroupMemberController()

router.get('/', authenticate, c.getAll);
router.get('/:id', authenticate, c.getOne);
router.post('/', authenticate, c.create);
router.patch('/:id', authenticate, c.update);
router.delete('/:id', authenticate, c.delete);

export default router;