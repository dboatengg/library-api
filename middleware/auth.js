import jwt from 'jsonwebtoken';

function requireAuth(req, res, next) {
  // get token from Authorization header
  const authHeader = req.headers['authorization']

  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided' })
  }

  // token comes as "Bearer eyJhbG..." — split and take the second part
  const token = authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: 'Invalid token format' })
  }
  
    // verify the token using your secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // attach the user info to the request
    req.user = decoded

    next()
  } 


// admin only middleware
function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  next()
}

export { requireAuth, requireAdmin };