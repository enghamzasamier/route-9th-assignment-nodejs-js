import jwt from 'jsonwebtoken'

const gatekeeper = (req, res, next) => {
  try {
    const { authorization: header } = req.headers

    if (!header) return res.status(401).json({ message: 'Authorization missing' })

    const credential = header.startsWith('Bearer ') ? header.split(' ')[1] : header
    const payload = jwt.verify(credential, process.env.JWT_SECRET || 'secret')
    
    req.userId = payload.userId
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Session invalid', error: err.message })
  }
}

export default gatekeeper
