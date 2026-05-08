const express = require('express')
const router = express.Router()
const verificationCodeService = require('../services/verification-code')
const authService = require('../services/auth')
const LoginAttempt = require('../models/login-attempt')
const { authenticate } = require('../middleware/auth')

// POST /api/auth/send-code
router.post('/send-code', async (req, res) => {
  try {
    const { phone } = req.body

    // Validate phone format
    if (!phone || !/^1[3-9]\d{9}$/.test(phone.trim())) {
      return res.status(400).json({ code: 40001, message: '手机号格式不正确' })
    }

    const trimmedPhone = phone.trim()

    // Check lock status
    const lockInfo = await LoginAttempt.getLockInfo(trimmedPhone)
    if (lockInfo) {
      return res.status(423).json({
        code: 42301,
        message: '登录已锁定，请10分钟后重试',
        data: { locked_until: lockInfo.lockedUntil, retry_after: lockInfo.retryAfter }
      })
    }

    const result = await verificationCodeService.sendCode(trimmedPhone)
    if (result.error) {
      return res.status(result.status).json({
        code: result.code,
        message: result.message,
        data: result.data
      })
    }

    res.json({ code: 0, message: '验证码发送成功', data: result.data })
  } catch (err) {
    console.error('send-code error:', err)
    res.status(500).json({ code: 50000, message: '服务器内部错误' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { phone, code, remember_me } = req.body

    // Validate phone
    if (!phone || !/^1[3-9]\d{9}$/.test(phone.trim())) {
      return res.status(400).json({ code: 40001, message: '手机号格式不正确' })
    }

    // Validate code
    if (!code || !/^\d{6}$/.test(code.trim())) {
      return res.status(400).json({ code: 40002, message: '验证码格式不正确' })
    }

    const result = await authService.login(phone.trim(), code.trim(), remember_me === true)
    if (result.error) {
      return res.status(result.status).json({
        code: result.code,
        message: result.message,
        data: result.data
      })
    }

    res.json({ code: 0, message: '登录成功', data: result.data })
  } catch (err) {
    console.error('login error:', err)
    res.status(500).json({ code: 50000, message: '服务器内部错误' })
  }
})

// POST /api/auth/logout
router.post('/logout', authenticate, (req, res) => {
  res.json({ code: 0, message: '退出成功' })
})

module.exports = router
