const pool = require('../config/database')

class LoginAttempt {
  static async findByPhone(phone) {
    const [rows] = await pool.execute(
      'SELECT * FROM login_attempts WHERE phone = ?',
      [phone]
    )
    return rows[0] || null
  }

  static async create(phone) {
    await pool.execute(
      'INSERT INTO login_attempts (phone, error_count, last_attempt_at) VALUES (?, 0, NOW())',
      [phone]
    )
    return { phone, error_count: 0, locked_until: null, last_attempt_at: new Date() }
  }

  static async findOrCreate(phone) {
    let attempt = await this.findByPhone(phone)
    if (!attempt) {
      await this.create(phone)
      attempt = await this.findByPhone(phone)
    }
    return attempt
  }

  static async isLocked(phone) {
    const attempt = await this.findByPhone(phone)
    if (!attempt || !attempt.locked_until) return false
    if (new Date(attempt.locked_until) <= new Date()) {
      // Lock expired, clear it
      await this.clearLock(phone)
      return false
    }
    return true
  }

  static async getLockInfo(phone) {
    const attempt = await this.findByPhone(phone)
    if (!attempt || !attempt.locked_until) return null
    if (new Date(attempt.locked_until) <= new Date()) {
      await this.clearLock(phone)
      return null
    }
    const retryAfter = Math.ceil((new Date(attempt.locked_until) - new Date()) / 1000)
    return { lockedUntil: attempt.locked_until, retryAfter }
  }

  static async incrementError(phone) {
    const attempt = await this.findOrCreate(phone)
    const newCount = attempt.error_count + 1
    if (newCount >= 3) {
      await pool.execute(
        `UPDATE login_attempts SET error_count = ?, locked_until = DATE_ADD(NOW(), INTERVAL 10 MINUTE), last_attempt_at = NOW() WHERE phone = ?`,
        [newCount, phone]
      )
    } else {
      await pool.execute(
        `UPDATE login_attempts SET error_count = ?, last_attempt_at = NOW() WHERE phone = ?`,
        [newCount, phone]
      )
    }
    return newCount
  }

  static async resetOnSuccess(phone) {
    await pool.execute(
      `UPDATE login_attempts SET error_count = 0, locked_until = NULL, last_attempt_at = NOW() WHERE phone = ?`,
      [phone]
    )
  }

  static async clearLock(phone) {
    await pool.execute(
      `UPDATE login_attempts SET error_count = 0, locked_until = NULL WHERE phone = ?`,
      [phone]
    )
  }
}

module.exports = LoginAttempt
