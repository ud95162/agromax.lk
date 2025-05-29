import mysql from "mysql2/promise"

// Create a connection pool
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST||'localhost',
  user: process.env.MYSQL_USER|| 'root',
  password: process.env.MYSQL_PASSWORD || '8494',
  database: process.env.MYSQL_DATABASE || 'agromax',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

// Get a connection from the pool for transactions
export async function getConnection() {
  return await pool.getConnection();
}

// Helper function to execute SQL queries
export async function executeQuery({ query, values = [] }) {
  try {
    const [results] = await pool.execute(query, values)
    return results
  } catch (error) {
    console.error("Database query error:", error)
    throw new Error("Database query failed")
  }
}

export default {
  executeQuery,
  getConnection
}
