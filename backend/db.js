const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '050305',
    database: 'sporttrack',
    multipleStatements: true,
    allowPublicKeyRetrieval: true,
    dateStrings: true
};

const pool = mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10
});

async function initDatabase() {
    try {
        const rootConn = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password,
            multipleStatements: true,
            allowPublicKeyRetrieval: true
        });
        await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
        await rootConn.query(`USE \`${dbConfig.database}\``);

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