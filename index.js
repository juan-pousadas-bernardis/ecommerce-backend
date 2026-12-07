import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './src/config/db.js'

import usersRoutes from './src/routes/users.routes.js'
import productsRoutes from './src/routes/products.routes.js'
import ordersRoutes from './src/routes/orders.routes.js'
import categoriesRoutes from './src/routes/categories.routes.js'
import paymentsRoutes from './src/routes/payments.routes.js'

const app = express()
const PORT = process.env.PORT || 3000

// Middlewares globales
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    name: 'BeatShop API (ecommerce-backend)',
    version: '1.0.0'
  })
})

// Rutas de la API
app.use('/api/users', usersRoutes)
app.use('/api/products', productsRoutes)
app.use('/api/orders', ordersRoutes)
app.use('/api/categories', categoriesRoutes)
app.use('/api/payments', paymentsRoutes)

// Manejo global de errores (incluyendo Multer / Cloudinary)
app.use((err, _req, res, _next) => {
  console.error('Error no controlado:', err)
  res.status(err.status || 500).json({
    message: err.message || 'Error interno del servidor'
  })
})

// Conectar a MongoDB Atlas y levantar el servidor
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor BeatShop corriendo en http://localhost:${PORT}`)
  })
})
