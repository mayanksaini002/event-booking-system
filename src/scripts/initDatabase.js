const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const { env } = require('../config/env');

const initDatabase = async () => {
  const schemaPath = path.join(__dirname, '..', '..', 'db', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  const connection = await mysql.createConnection({
    host: env.dbHost,
    port: env.dbPort,
    user: env.dbUser,
    password: env.dbPassword,
    multipleStatements: true
  });

  try {
    await connection.query(schema);

    console.log('Database schema initialized successfully.');
  } finally {
    await connection.end();
  }
};

initDatabase().catch((error) => {
  console.error('Failed to initialize database schema:', error.message);
  process.exit(1);
});
