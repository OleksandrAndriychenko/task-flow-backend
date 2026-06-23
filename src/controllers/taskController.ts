import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { Task } from '../models/index';

// 1. Создать задачу
export const createTask = async (req: AuthRequest, res: Response): Promise<any> => {
    try {
        const { title, description } = req.body;
        
        // 🔹 Явно вытаскиваем userId через приведение к any, чтобы Express его точно отдал
        const userId = (req as any).userId;

        console.log('Попытка создания задачи. Вытащенный userId:', userId);

        if (!userId) {
            return res.status(401).json({ message: 'Ошибка авторизации: ID пользователя не найден в запросе' });
        }

        if (!title) {
            return res.status(400).json({ message: 'Название задачи обязательно' });
        }

        const task = await Task.create({
            title,
            description,
            userId: Number(userId), // Гарантируем, что это число
        });

        return res.status(201).json(task);
    } catch (error: any) {
        return res.status(500).json({ message: 'Ошибка создания задачи', error: error.message });
    }
};

// 2. Получить все задачи текущего пользователя
export const getTasks = async (req: AuthRequest, res: Response): Promise<any> => {
    try {
        const userId = (req as any).userId;

        const tasks = await Task.findAll({ where: { userId } });
        return res.json(tasks);
    } catch (error: any) {
        return res.status(500).json({ message: 'Ошибка получения задач', error: error.message });
    }
};

// 3. Обновить статус или описание задачи
export const updateTask = async (req: AuthRequest, res: Response): Promise<any> => {
    try {
        const { id } = req.params;
        const { title, description, status } = req.body;
        const userId = req.userId;

        const task = await Task.findOne({ where: { id, userId } });

        if (!task) {
        return res.status(404).json({ message: 'Задача не найдена' });
        }

        // Обновляем поля, если они переданы
        if (title !== undefined) task.set('title', title);
        if (description !== undefined) task.set('description', description);
        if (status !== undefined) task.set('status', status);

        await task.save();

        return res.json(task);
    } catch (error: any) {
        return res.status(500).json({ message: 'Ошибка обновления задачи', error: error.message });
    }
};

// 4. Удалить задачу
export const deleteTask = async (req: AuthRequest, res: Response): Promise<any> => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const task = await Task.findOne({ where: { id, userId } });

        if (!task) {
            return res.status(404).json({ message: 'Задача не найдена' });
        }

        await task.destroy();
        return res.json({ message: 'Задача успешно удалена' });
    } catch (error: any) {
        return res.status(500).json({ message: 'Ошибка удаления задачи', error: error.message });
    }
};