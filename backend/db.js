const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '050305', 
    database: 'sporttrack',
    multipleStatements: true
};

const pool = mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10
});

async function initDatabase() {
    try {
        // 1. Créer la base de données si elle n'existe pas encore
        const rootConn = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password,
            multipleStatements: true
        });
        await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
        await rootConn.query(`USE \`${dbConfig.database}\``);

        // 2. Exécuter schema.sql
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        await rootConn.query(schema);

        await rootConn.end();
        console.log('Connected to MySQL database and schema initialized.');
    } catch (err) {
        console.error('Database initialization error:', err.message);
    }
}

initDatabase();

module.exports = pool;