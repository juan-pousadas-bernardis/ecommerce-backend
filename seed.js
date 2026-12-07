import 'dotenv/config'
import bcrypt from 'bcrypt'
import { connectDB } from './src/config/db.js'
import User from './src/models/User.model.js'
import Category from './src/models/Category.model.js'
import Product from './src/models/Product.model.js'

const INITIAL_CATEGORIES = [
  'Hip Hop',
  'Trap',
  'R&B',
  'Jazz',
  'House',
  'Electronic',
  'Latin'
]

const INITIAL_PRODUCTS = [
  {
    name: 'Boombap Classic',
    price: 85000,
    description:
      'Beat boombap con samples vintage de vinilo, kicks pesados y scratches analógicos auténticos. Ideal para raperos que buscan ese sonido clásico de la vieja escuela con un toque moderno.',
    image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/outdoor_ambience.ogg',
    category: 'Hip Hop',
    bpm: 92,
    stock: 15
  },
  {
    name: 'Trap Looper',
    price: 45000,
    description:
      'Beat trap con 808 profundos, hi-hats en tresillo y atmósfera oscura. Diseñado para rimas rápidas y coros energéticos con pegada de club.',
    image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/daytime_forest_bonfire.ogg',
    category: 'Hip Hop',
    bpm: 140,
    stock: 20
  },
  {
    name: 'Melodic Drill',
    price: 50000,
    description:
      'Beat drill con melodías emotivas de piano y cuerdas, 808 slides agresivos y patrones de percusión sincopados al estilo UK y New York.',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    audioUrl: '',
    category: 'Trap',
    bpm: 142,
    stock: 12
  },
  {
    name: 'Dark R&B',
    price: 65000,
    description:
      'Beat R&B contemporáneo con pads atmosféricos envolventes, grooves lentos y líneas de bajo sub con texturas vocales procesadas.',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
    audioUrl: '',
    category: 'R&B',
    bpm: 85,
    stock: 10
  },
  {
    name: 'Jazz Fusion',
    price: 55000,
    description:
      'Beat jazz fusión con piano acústico grabado en estudio, batería con escobillas y swing refinado, sumado a un contrabajo walking muy cálido.',
    image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=800&q=80',
    audioUrl: '',
    category: 'Jazz',
    bpm: 95,
    stock: 8
  },
  {
    name: 'House Vibe',
    price: 40000,
    description:
      'Beat house enérgico con groove four-on-the-floor, sintetizadores analógicos brillantes y drops listos para encender cualquier pista.',
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
    audioUrl: '',
    category: 'House',
    bpm: 124,
    stock: 25
  },
  {
    name: 'Ambient Dreams',
    price: 70000,
    description:
      'Beat ambient con texturas etéreas, pads evolutivos y ritmos minimalistas. Perfecto para proyectos conceptuales, intros y bandas sonoras.',
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80',
    audioUrl: '',
    category: 'Electronic',
    bpm: 110,
    stock: 10
  },
  {
    name: 'Latin Flow',
    price: 60000,
    description:
      'Beat latino con percusión caribeña, dembow moderno, bajos redondos y acordes de guitarra acústica que contagian movimiento.',
    image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80',
    audioUrl: '',
    category: 'Latin',
    bpm: 98,
    stock: 15
  }
]

const runSeed = async () => {
  try {
    await connectDB()

    // 1. Usuarios de prueba requeridos (admin@admin.com y cliente@cliente.com)
    const hashedPassword = await bcrypt.hash('1234', 10)
    const testUsers = [
      {
        name: 'Administrador BeatShop',
        email: 'admin@admin.com',
        password: hashedPassword,
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
        province: 'buenos-aires',
        birthDate: '2000-01-01'
      },
      {
        name: 'Cliente BeatShop',
        email: 'cliente@cliente.com',
        password: hashedPassword,
        role: 'client',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
        province: 'caba',
        birthDate: '2001-05-15'
      }
    ]

    for (const userData of testUsers) {
      const exists = await User.findOne({ email: userData.email })
      if (!exists) {
        await User.create(userData)
        console.log(`✅ Usuario creado: ${userData.email} (${userData.role})`)
      } else {
        exists.password = hashedPassword
        exists.role = userData.role
        await exists.save()
        console.log(`🔄 Usuario actualizado: ${userData.email} (${userData.role})`)
      }
    }

    // 2. Categorías iniciales
    for (const catName of INITIAL_CATEGORIES) {
      await Category.updateOne(
        { name: catName },
        { $setOnInsert: { name: catName } },
        { upsert: true }
      )
    }
    console.log('✅ Categorías iniciales verificadas')

    // 3. Productos iniciales (solo si no hay productos cargados)
    const productCount = await Product.countDocuments()
    if (productCount === 0) {
      await Product.insertMany(INITIAL_PRODUCTS)
      console.log(`✅ ${INITIAL_PRODUCTS.length} beats iniciales insertados`)
    } else {
      console.log(`ℹ️ Ya existen ${productCount} productos en la base de datos`)
    }

    console.log('🎉 Seed finalizado con éxito')
    process.exit(0)
  } catch (error) {
    console.error('❌ Error al ejecutar seed:', error)
    process.exit(1)
  }
}

runSeed()
