import 'dotenv/config'
import app from './app.js'

const PORT = process.env.PORT || 3000

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err)
  process.exit(1)
})

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err)
  process.exit(1)
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})