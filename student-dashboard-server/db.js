const mysql = require("mysql2");
require("dotenv").config();

const connectionUri = process.env.DATABASE_URL || process.env.DB_URL;

const sslConfig =
  process.env.DB_SSL === "true"
    ? {
        rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === "true",
      }
    : undefined;

const poolConfig = connectionUri
  ? {
      uri: connectionUri,
      waitForConnections: true,
      connectionLimit: process.env.VERCEL ? 3 : 10,
      queueLimit: 0,
      enableKeepAlive: true,
      ...(sslConfig ? { ssl: sslConfig } : {}),
    }
  : {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: process.env.VERCEL ? 3 : 10,
      queueLimit: 0,
      enableKeepAlive: true,
      ...(sslConfig ? { ssl: sslConfig } : {}),
    };

const db = mysql.createPool(poolConfig);

if (!process.env.VERCEL) {
  db.getConnection((err, connection) => {
    if (err) {
      console.error("MySQL connection failed:", err);
      return;
    }

    console.log("MySQL connection pool is ready!");
    connection.release();
  });
}

module.exports = db;
