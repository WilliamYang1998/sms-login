function errorHandler(err, req, res, _next) {
  console.error(err.stack)

  const statusCode = err.statusCode || 500
  const code = err.code || 50000
  const message = err.message || '服务器内部错误'

  res.status(statusCode).json({
    code,
    message,
    data: err.data || undefined
  })
}

module.exports = errorHandler
