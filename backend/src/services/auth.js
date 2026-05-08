const jwt = require('jsonwebtoken')
const config = require('../config')
const User = require('../models/user')
const LoginAttempt = require('../models/login-attempt')
const verificationCodeService = require('./verification-code')

class AuthService {
  async login(phone, code, rememberMe = false) {
    // Check if locked
    const lockInfo = await LoginAttempt.getLockInfo(phone)
    if (lockInfo) {
      return {
        error: true,
        code: 42301,
        status: 423,
        message: '登录已锁定，请10分钟后重试',
        data: { locked_until: lockInfo.lockedUntil, retry_after: lockInfo.retryAfter }
      }
    }

    // Verify code
    const result = await verificationCodeService.verifyCode(phone, code)
    if (!result.valid) {
      const errorCount = await LoginAttempt.incrementError(phone)
      const remaining = 3 - errorCount
      if (remaining <= 0) {
        return {
          error: true,
          code: 42301,
          status: 423,
          message: '登录已锁定，请10分钟后重试',
          data: { locked_until: new Date(Date.now() + 10 * 60 * 1000).toISOString(), retry_after: 600 }
        }
      }
      return {
        error: true,
        code: result.code,
        status: 401,
        message: result.message,
        data: { attempts_remaining: remaining }
      }
    }

    // Reset error count on success
    await LoginAttempt.resetOnSuccess(phone)

    // Find or create user
    const user = await User.findOrCreateByPhone(phone)

    // Generate JWT
    const expiresIn = rememberMe ? config.jwt.expireRemember : config.jwt.expireSession
    const token = jwt.sign(
      { sub: String(user.id), phone: user.phone, remember_me: rememberMe },
      config.jwt.secret,
      { expiresIn }
    )

    // Calculate expires_in in seconds
    const expiresInSeconds = rememberMe ? 30 * 24 * 3600 : 2 * 3600

    return {
      error: false,
      data: {
        token,
        token_type: 'Bearer',
        expires_in: expiresInSeconds,
        user: {
          id: user.id,
          phone: User.maskPhone(user.phone),
          nickname: user.nickname,
          status: user.status
        }
      }
    }
  }

  async getLockStatus(phone) {
    return LoginAttempt.getLockInfo(phone)
  }
}

module.exports = new AuthService()
