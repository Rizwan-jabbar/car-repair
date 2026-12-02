import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import connectDB from './db/db.js'
import router from './routes/routes.js'
const app = express()
dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '.env')
})
app.set('trust proxy', 1)

const PORT = process.env.PORT || 3000
const uploadsPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'uploads')

app.use(express.json())
app.use(cors())
app.use('/uploads', express.static(uploadsPath))



app.use('/api/auth', router)

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Car Repair Backend Running Successfully"
  });
});


const startServer = async () => {
    await connectDB()
    app.listen(PORT, () => {
        console.log(`app is running on port ${PORT}`)
    })
}

startServer().catch((error) => {
    console.error('Server startup failed:', error)
    process.exit(1)
})
