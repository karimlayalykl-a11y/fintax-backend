const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const initializeDatabase = async () => {
    let connection;

    try {
        console.log('Connecting to MySQL...');

        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            multipleStatements: true
        });

        console.log('Connected successfully.');

        const schema = fs.readFileSync(
            path.join(__dirname, 'schema.sql'),
            'utf8'
        );

        console.log('Creating database tables...');
        await connection.query(schema);

        console.log('Database schema created successfully.');

        const seed = fs.readFileSync(
            path.join(__dirname, 'seed.sql'),
            'utf8'
        );

        console.log('Inserting initial data...');
        await connection.query(seed);

        console.log('Initial data inserted successfully.');
        console.log('FinTax database initialization completed.');

    } catch (error) {
        console.error('Database initialization failed:', error.message);
        process.exitCode = 1;

    } finally {
        if (connection) {
            await connection.end();
        }
    }
};

initializeDatabase();