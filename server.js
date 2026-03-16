require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const session = require('express-session')
const MongoStore = require('connect-mongo')
const cors = require('cors')

const authRoutes = require('./src/routes/auth')
const taskRoutes = require('./src/routes/tasks')
const healthRoutes = require('./src/routes/health')

const app = express()
const PORT = process.env.PORT || 4000

app.use(express.json())
// Allow the frontend origin to be reflected for dev (so cookies/credentials work).
// In production set FRONTEND_ORIGIN explicitly in .env.
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || true, // echo origin for dev
  credentials: true,
}))

const mongoUrl = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mern_tasks'

async function start() {
  try {
    await mongoose.connect(mongoUrl)
    console.log('Connected to MongoDB')
  } catch (err) {
    console.error('Mongo connection error', err)
    process.exit(1)
  }

  // configure session store using existing mongoose client
  app.use(session({
    secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ client: mongoose.connection.getClient() }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
  }))

  app.use('/api/auth', authRoutes)
  app.use('/api/tasks', taskRoutes)
  app.use('/api/health', healthRoutes)

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

start()
