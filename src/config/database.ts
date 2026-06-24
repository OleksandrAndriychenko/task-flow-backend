import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(process.env.DATABASE_URL as string, {
    dialect: 'postgres',
    logging: false, // по желанию, отключает лишний спам логов в консоли
    
    // ДОБАВЛЯЕМ ЭТОТ БЛОК:
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false, // Позволяет подключаться без явного указания локального CA-сертификата
        },
    },
});

export default sequelize;