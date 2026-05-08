const pool = require('../config/database')

async function up() {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS login_attempts (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      phone VARCHAR(20) UNIQUE NOT NULL,
      error_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
      locked_until DATETIME DEFAULT NULL,
      last_attempt_at DATETIME NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `)
}

async function down() {
  await pool.execute('DROP TABLE IF EXISTS login_attempts')
}

module.exports = { up, down }
