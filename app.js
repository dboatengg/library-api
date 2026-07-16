import "dotenv/config"
import express from 'express'
import bookRoutes from './routes/books.js'
import borrowingRoutes from './routes/borrowings.js'
import memberRoutes from './routes/members.js'
import authRoutes from './routes/auth.js'

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(express.json())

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

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})