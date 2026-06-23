import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Расширяем стандартный интерфейс Request в Express, чтобы добавить туда поле userId
export interface AuthRequest extends Request {
    userId?: number;
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): any => {
  // Получаем токен из заголовка Authorization (формат: "Bearer ТОКЕН")
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Нет авторизации: токен отсутствует' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            return res.status(500).json({ message: 'Ошибка конфигурации сервера' });
        }

        // Расшифровываем токен
        const decoded = jwt.verify(token, jwtSecret) as { userId: number };
        
        // Записываем id пользователя в объект запроса, чтобы контроллеры задач его видели
        req.userId = decoded.userId;
        
        // Пропускаем запрос дальше к контроллеру
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Нет авторизации: неверный или просроченный токен' });
    }
};