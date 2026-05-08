function httpsRedirect(req, res, next) {
  if (req.headers['x-forwarded-proto'] === 'http') {
    return res.redirect(301, `https://${req.headers.host}${req.url}`)
  }
  next()
}

module.exports = httpsRedirect
