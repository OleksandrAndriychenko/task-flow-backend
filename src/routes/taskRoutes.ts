import { Router } from 'express';
import { createTask, getTasks, updateTask, deleteTask } from '../controllers/taskController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Защищаем все маршруты ниже этой строчки
router.use(authMiddleware);

router.post('/', createTask);      // POST /api/tasks
router.get('/', getTasks);        // GET /api/tasks
router.put('/:id', updateTask);    // PUT /api/tasks/:id
router.delete('/:id', deleteTask); // DELETE /api/tasks/:id

export default router;