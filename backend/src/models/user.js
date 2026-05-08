const pool = require('../config/database')

class User {
  static async findByPhone(phone) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE phone = ?', [phone])
    return rows[0] || null
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id])
    return rows[0] || null
  }

  static async createFromPhone(phone) {
    const [result] = await pool.execute(
      'INSERT INTO users (phone, status) VALUES (?, 1)',
      [phone]
    )
    return { id: result.insertId, phone, nickname: null, status: 1 }
  }

  static async findOrCreateByPhone(phone) {
    let user = await this.findByPhone(phone)
    if (!user) {
      user = await this.createFromPhone(phone)
    }
    return user
  }

  static async maskPhone(phone) {
    if (phone.length >= 11) {
      return phone.slice(0, 3) + '****' + phone.slice(7)
    }
    return phone
  }
}

module.exports = User
