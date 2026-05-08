const express = require('express')
const cors = require('cors')
const config = require('./config')

const app = express()

app.use(cors())
app.use(express.json())

// Routes
const authRoutes = require('./routes/auth')
app.use('/api/auth', authRoutes)

// Error handler
app.use((err, req, res, _next) => {
  console.error(err.stack)
  res.status(500).json({ code: 50000, message: '服务器内部错误' })
})

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`)
  })
}

module.exports = app
