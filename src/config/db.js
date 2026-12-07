import mongoose from 'mongoose'

/**
 * Conecta el servidor a MongoDB Atlas usando MONGODB_URI.
 * Si la conexión falla, detiene el proceso inmediatamente.
 */
export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI
    if (!uri) {
      throw new Error('La variable de entorno MONGODB_URI no está definida en .env')
    }
    const conn = await mongoose.connect(uri)
    console.log(`✅ MongoDB conectado: ${conn.connection.host}`)
  } catch (error) {
    console.error('❌ Error al conectar con MongoDB:', error.message)
    process.exit(1)
  }
}

export default connectDB
