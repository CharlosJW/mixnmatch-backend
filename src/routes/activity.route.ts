import { Router } from 'express';
import { ActivityController } from '../controllers/activity.controller.js';

const router = Router();
const a = new ActivityController()

router.get('/', a.getAll);
router.get('/:id', a.getOne);
router.post('/', a.create);
router.patch('/:id', a.update);
router.delete('/:id', a.delete);

export default router;