const bcrypt = require('bcrypt')
const VerificationCode = require('../models/verification-code')
const { createSmsProvider } = require('./sms-provider')

const CODE_EXPIRY_SECONDS = 300 // 5 minutes
const CODE_COOLDOWN_SECONDS = 60
const DAILY_LIMIT = 10

class VerificationCodeService {
  constructor() {
    this.smsProvider = createSmsProvider()
  }

  async sendCode(phone) {
    // Check daily limit
    const todayCount = await VerificationCode.countTodayByPhone(phone)
    if (todayCount >= DAILY_LIMIT) {
      return {
        error: true,
        code: 42902,
        status: 429,
        message: '今日发送次数已达上限',
        data: { daily_limit: DAILY_LIMIT }
      }
    }

    // Check 60s cooldown
    const lastSentAt = await VerificationCode.findLatestSentAt(phone)
    if (lastSentAt) {
      const elapsed = (Date.now() - new Date(lastSentAt).getTime()) / 1000
      if (elapsed < CODE_COOLDOWN_SECONDS) {
        return {
          error: true,
          code: 42901,
          status: 429,
          message: '请求过于频繁，请60秒后重试',
          data: { retry_after: Math.ceil(CODE_COOLDOWN_SECONDS - elapsed) }
        }
      }
    }

    // Generate 6-digit code
    const code = String(Math.floor(100000 + Math.random() * 900000))
    const codeHash = await bcrypt.hash(code, 10)
    const expiresAt = new Date(Date.now() + CODE_EXPIRY_SECONDS * 1000)

    // Invalidate previous unused codes
    await VerificationCode.invalidatePrevious(phone)

    // Store hashed code
    await VerificationCode.create(phone, codeHash, expiresAt)

    // Send via SMS
    try {
      await this.smsProvider.send(phone, code)
    } catch (err) {
      return {
        error: true,
        code: 50001,
        status: 500,
        message: '短信发送失败，请稍后重试'
      }
    }

    return {
      error: false,
      data: {
        expires_in: CODE_EXPIRY_SECONDS,
        cooldown: CODE_COOLDOWN_SECONDS
      }
    }
  }

  async verifyCode(phone, inputCode) {
    const record = await VerificationCode.findLatestUnused(phone)
    if (!record) {
      return {
        valid: false,
        code: 40102,
        message: '验证码已过期，请重新获取'
      }
    }

    const match = await bcrypt.compare(inputCode, record.code_hash)
    if (!match) {
      return {
        valid: false,
        code: 40101,
        message: '验证码错误，请重新输入'
      }
    }

    // Mark code as used
    await VerificationCode.markUsed(record.id)

    return { valid: true }
  }
}

module.exports = new VerificationCodeService()
