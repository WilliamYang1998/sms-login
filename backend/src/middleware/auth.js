const jwt = require('jsonwebtoken')
const config = require('../config')

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ code: 40100, message: '未登录或登录已过期' })
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, config.jwt.secret)
    req.user = decoded
    next()
  } catch (err) {
    return res.status(401).json({ code: 40100, message: '未登录或登录已过期' })
  }
}

module.exports = { authenticate }
