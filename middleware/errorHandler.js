// import { error } from 'winston'
import logger from '../utils/logger.js'

function errorHandler(err, req, res, next) {
  // log the error
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  })

  // custom AppError — thrown manually from routes
  if (err.name === 'AppError') {
    return res.status(err.statusCode).json({ error: err.message })
  }

  // Prisma — unique constraint violated (duplicate entry)
  if (err.code === 'P2002') {
    return res.status(400).json({ error: 'A record with that value already exists' })
  }

  // Prisma — record not found
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Record not found' })
  }

  // JWT — invalid token
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' })
  }

  // JWT — expired token
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expired' })
  }

  // Zod — validation errors
  if (err.name === 'ZodError') {
    return res.status(400).json({ errors: err.errors })
  }

  // default — unknown error
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  })
}

export default errorHandler;