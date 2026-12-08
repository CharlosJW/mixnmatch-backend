import { Router } from 'express';
import { create, getAll, getOne, remove, update } from '../controllers/group_member.controller.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', create);
router.patch('/:id', update);
router.delete('/:id', remove);

export default router;