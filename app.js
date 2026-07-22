import "dotenv/config"
import express from 'express'
import bookRoutes from './routes/books.js'
import borrowingRoutes from './routes/borrowings.js'
import memberRoutes from './routes/members.js'
import authRoutes from './routes/auth.js'
import morgan from "morgan"
import errorHandler from "./middleware/errorHandler.js"

const app = express()
// const PORT = process.env.PORT || 3000

// Middleware
app.use(express.json())
app.use(morgan('dev'))

// Public Routes
app.use('/auth', authRoutes)

// Protected Routes
app.use('/api/books', bookRoutes)  
app.use('/api/borrowings', borrowingRoutes) 
app.use('/api/members', memberRoutes)

// Root route
app.get('/', (req, res) => {
  res.send('Welcome to the Library API')
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' })
  }
  next(err)
})

// error handling
app.use(errorHandler)

// another handling
// process.on('uncaughtException', (err) => {
//   console.error('Uncaught Exception:', err)
//   process.exit(1)
// })

// process.on('unhandledRejection', (err) => {
//   console.error('Unhandled Rejection:', err)
//   process.exit(1)
// })

// Start the server
// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`)
// })

export default app;