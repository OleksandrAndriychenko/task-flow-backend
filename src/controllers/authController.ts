import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index';

// 🔹 РЕГИСТРАЦИЯ
export const register = async (req: Request, res: Response): Promise<any> => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Пожалуйста, заполните все поля' });
        }

        // Проверяем, существует ли уже такой пользователь
        const candidate = await User.findOne({ where: { email } });
            if (candidate) {
            return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
        }

        // Хешируем пароль (10 — это соль/уровень безопасности)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Создаем пользователя в БД
        await User.create({
            email,
            password: hashedPassword,
        });

        return res.status(201).json({ message: 'Пользователь успешно зарегистрирован' });
    } catch (error: any) {
        return res.status(500).json({ message: 'Ошибка сервера при регистрации', error: error.message });
    }
};

// 🔹 ВХОД (ЛОГИН)
export const login = async (req: Request, res: Response): Promise<any> => {
    try {
        const { email, password } = req.body;

        // Лог для проверки: посмотрим, что вообще прилетает в сервер от Postman
        console.log('Пришедшие данные:', { email, password });

        if (!email || !password) {
            return res.status(400).json({ message: 'Пожалуйста, заполните все поля' });
        }

        // Ищем пользователя и ПРИНУДИТЕЛЬНО заставляем Sequelize выбрать поле password
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(400).json({ message: 'Неверный email или пароль' });
        }

    // Используем метод .get({ plain: true }), чтобы вытащить чистый JS-объект со всеми полями из БД
        const userData = user.get({ plain: true });
    
        console.log('Сырые данные пользователя из БД:', userData);

        if (!userData.password) {
            return res.status(500).json({ message: 'Ошибка: Пароль пользователя отсутствует в объекте БД' });
        }

    // Сравниваем пришедший пароль с хэшем из userData
        const isMatch = await bcrypt.compare(password, userData.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Неверный email или пароль' });
        }

        const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        return res.status(500).json({ message: 'Ошибка конфигурации сервера: отсутствует секретный ключ' });
        }

        // 🔹 ИСПРАВЛЕНИЕ: Берем id строго из userData, где он гарантированно есть
        const token = jwt.sign(
            { userId: userData.id }, 
            jwtSecret,
            { expiresIn: '24h' }
        );

        return res.json({
            token,
            user: { id: userData.id, email: userData.email }
        });
    } catch (error: any) {
        return res.status(500).json({ message: 'Ошибка сервера при входе', error: error.message });
    }
};