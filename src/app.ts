import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sequelize from './config/database';

// Импортируем связи моделей
import './models/index'; 

// 1. Импортируем роутер аутентификации
import authRoutes from './routes/authRoutes';
import taskRoutes from './routes/taskRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors({
    origin: process.env.FRONTEND_URL ? [process.env.FRONTEND_URL, 'http://localhost:3000'] : 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());

// 2. Подключаем эндпоинты (все они будут начинаться с /api/auth)
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/', (req: Request, res: Response) => {
    res.json({ message: "TS API на PostgreSQL успешно работает!" });
});

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('🐘 Соединение с PostgreSQL успешно установлено (через TS)!');
        
        await sequelize.sync({ alter: true });

        app.listen(Number(PORT), '0.0.0.0', () => {
            console.log(`🚀 TS Сервер запущен на порту ${PORT} и слушает 0.0.0.0`);
        });
    } catch (error) {
        console.error('❌ Ошибка подключения к БД:', error);
    }
}

startServer();