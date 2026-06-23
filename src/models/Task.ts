import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface TaskAttributes {
    id: number;
    title: string;
    description: string | null;
    status: 'todo' | 'in progress' | 'done';
    userId: number;
}

interface TaskCreationAttributes extends Optional<TaskAttributes, 'id' | 'description' | 'status'> {}

class Task extends Model<TaskAttributes, TaskCreationAttributes> implements TaskAttributes {
    public id!: number;
    public title!: string;
    public description!: string | null;
    public status!: 'todo' | 'in progress' | 'done';
    public userId!: number;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Task.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
            title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
            description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
            status: {
            type: DataTypes.ENUM('todo', 'in progress', 'done'),
            defaultValue: 'todo',
            allowNull: false,
        },
            userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        sequelize,
        tableName: 'tasks',
    }
);

export default Task;