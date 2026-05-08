const pool = require('../config/database')

async function up() {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      phone VARCHAR(20) UNIQUE NOT NULL,
      nickname VARCHAR(50) DEFAULT NULL,
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1=active, 0=disabled',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_phone (phone)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `)
}

async function down() {
  await pool.execute('DROP TABLE IF EXISTS users')
}

module.exports = { up, down }
