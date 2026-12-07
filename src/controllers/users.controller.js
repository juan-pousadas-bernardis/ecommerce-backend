import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.model.js'

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      email: user.email
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export const getAllUsers = async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 })
    res.json(users)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios', error: error.message })
  }
}

export const getUserById = async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'No tenés permisos para ver este usuario' })
    }

    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' })
    }
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuario', error: error.message })
  }
}

export const createUser = async (req, res) => {
  try {
    const { name, fullname, email, password, role, birthDate, birthdate, province, notes, avatar, image } = req.body

    const normalizedEmail = (email || '').trim().toLowerCase()
    const normalizedName = (name || fullname || '').trim()

    if (!normalizedName || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Nombre, email y contraseña son obligatorios' })
    }

    const existing = await User.findOne({ email: normalizedEmail })
    if (existing) {
      return res.status(409).json({ message: 'Ya existe un usuario registrado con ese correo electrónico' })
    }

    const hashedPassword = await bcrypt.hash(String(password).trim(), 10)
    const avatarUrl = req.file?.path || avatar || image || '/assets/images/user2.png'

    const newUser = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: role === 'admin' ? 'admin' : 'client',
      avatar: avatarUrl,
      birthDate: birthDate || birthdate || '',
      province: province || '',
      notes: notes || ''
    })

    const token = generateToken(newUser)

    res.status(201).json({
      user: newUser,
      token
    })
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar usuario', error: error.message })
  }
}

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body
    const normalizedEmail = (email || '').trim().toLowerCase()

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email y contraseña requeridos' })
    }

    const user = await User.findOne({ email: normalizedEmail })
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas: usuario no encontrado' })
    }

    const isMatch = await bcrypt.compare(String(password).trim(), user.password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciales inválidas: contraseña incorrecta' })
    }

    const token = generateToken(user)

    res.json({
      token,
      user
    })
  } catch (error) {
    res.status(500).json({ message: 'Error al iniciar sesión', error: error.message })
  }
}

export const updateUser = async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'No tenés permisos para actualizar este usuario' })
    }

    const { name, fullname, email, password, role, birthDate, birthdate, province, notes, avatar, image } = req.body

    const updates = {}
    if (name || fullname) updates.name = (name || fullname).trim()
    if (email) updates.email = email.trim().toLowerCase()
    if (birthDate !== undefined || birthdate !== undefined) updates.birthDate = birthDate ?? birthdate
    if (province !== undefined) updates.province = province
    if (notes !== undefined) updates.notes = notes

    if (req.file?.path) {
      updates.avatar = req.file.path
    } else if (avatar || image) {
      updates.avatar = avatar || image
    }

    if (password && String(password).trim().length > 0) {
      updates.password = await bcrypt.hash(String(password).trim(), 10)
    }

    if (role && req.user.role === 'admin') {
      updates.role = role === 'admin' ? 'admin' : 'client'
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    })

    if (!updatedUser) {
      return res.status(404).json({ message: 'Usuario no encontrado' })
    }

    res.json(updatedUser)
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar usuario', error: error.message })
  }
}

export const deleteUser = async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id)
    if (!deleted) {
      return res.status(404).json({ message: 'Usuario no encontrado' })
    }
    res.json({ message: 'Usuario eliminado correctamente', id: req.params.id })
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar usuario', error: error.message })
  }
}
