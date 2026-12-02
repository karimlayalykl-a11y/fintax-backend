const db = require('./Config/db');

async function testConnection() {
    try {
        const [rows] = await db.query('SELECT 1 AS result');

        console.log('Database connected successfully!');
        console.log(rows[0]);

    } catch (error) {
        console.error('Database connection failed:', error.message);

    } finally {
        await db.end();
    }
}

testConnection();