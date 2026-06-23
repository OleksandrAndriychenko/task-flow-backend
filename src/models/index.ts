import sequelize from '../config/database'; // 🔹 Исправили импорт (убрали фигурные скобки)
import User from './User';
import Task from './Task';

// Один ко многим: Пользователь имеет много задач
User.hasMany(Task, {
    foreignKey: 'userId',
    as: 'tasks',
    onDelete: 'CASCADE',
});

// Каждая задача строго принадлежит конкретному пользователю
Task.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
});

// 🔹 Экспортируем всё красиво
export { sequelize, User, Task };