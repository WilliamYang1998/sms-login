const pool = require('../config/database')

class VerificationCode {
  static async create(phone, codeHash, expiresAt) {
    const [result] = await pool.execute(
      'INSERT INTO verification_codes (phone, code_hash, expires_at) VALUES (?, ?, ?)',
      [phone, codeHash, expiresAt]
    )
    return result.insertId
  }

  static async invalidatePrevious(phone) {
    await pool.execute(
      `UPDATE verification_codes SET used_at = NOW()
       WHERE phone = ? AND used_at IS NULL AND expires_at > NOW()`,
      [phone]
    )
  }

  static async findLatestUnused(phone) {
    const [rows] = await pool.execute(
      `SELECT * FROM verification_codes
       WHERE phone = ? AND used_at IS NULL AND expires_at > NOW()
       ORDER BY created_at DESC LIMIT 1`,
      [phone]
    )
    return rows[0] || null
  }

  static async markUsed(id) {
    await pool.execute(
      'UPDATE verification_codes SET used_at = NOW() WHERE id = ?',
      [id]
    )
  }

  static async countTodayByPhone(phone) {
    const [rows] = await pool.execute(
      `SELECT COUNT(*) as count FROM verification_codes
       WHERE phone = ? AND created_at >= CURDATE()`,
      [phone]
    )
    return rows[0].count
  }

  static async findLatestSentAt(phone) {
    const [rows] = await pool.execute(
      `SELECT created_at FROM verification_codes
       WHERE phone = ? ORDER BY created_at DESC LIMIT 1`,
      [phone]
    )
    return rows[0] ? rows[0].created_at : null
  }
}

module.exports = VerificationCode
