/**
 * Database seed script
 * Run: npm run db:seed
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'login_dashboard',
    multipleStatements: true,
  });

  try {
    console.log('Seeding database...');
    const seedSQL = fs.readFileSync(
      path.join(__dirname, '../database/seed.sql'),
      'utf8'
    );
    await connection.query(seedSQL);
    console.log('✅ Seed complete.');
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

seed();
