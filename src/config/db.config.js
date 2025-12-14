const mysql = require('mysql2/promise');
require('dotenv').config();

// Database connection pool configuration
// const pool = mysql.createPool({
//   host: process.env.DB_HOST || '',
//   user: process.env.DB_USER || '',
//   password: process.env.DB_PASSWORD || '',
//   database: process.env.DB_DATABASE || '',
//   waitForConnections: true,
//   connectionLimit: 100,
//   queueLimit: 0
// });

const conn = {
  host: process.env.DB_HOST || '',
  user: process.env.DB_USER || '',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || '',
  waitForConnections: true,
  connectionLimit: 100,
  queueLimit: 0,
  decimalNumbers: true,
};

const pool = mysql.createPool(conn);
// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('Connected To Database Successfully !!!!!');
    connection.release();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    return false;
  }
}

module.exports = {
  pool,
  conn,
  testConnection
}; 