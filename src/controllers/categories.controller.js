import Category from '../models/Category.model.js'

export const getCategories = async (_req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 })
    res.json(categories)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener categorías', error: error.message })
  }
}

export const createCategory = async (req, res) => {
  try {
    const { name } = req.body
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'El nombre de la categoría es obligatorio' })
    }

    const existing = await Category.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') })
    if (existing) {
      return res.status(409).json({ message: 'La categoría ya existe' })
    }

    const category = await Category.create({ name: name.trim() })
    res.status(201).json(category)
  } catch (error) {
    res.status(500).json({ message: 'Error al crear categoría', error: error.message })
  }
}

export const updateCategory = async (req, res) => {
  try {
    const { name } = req.body
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'El nombre es obligatorio' })
    }

    const updated = await Category.findByIdAndUpdate(
      req.params.id,
      { name: name.trim() },
      { new: true, runValidators: true }
    )

    if (!updated) {
      return res.status(404).json({ message: 'Categoría no encontrada' })
    }

    res.json(updated)
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar categoría', error: error.message })
  }
}

export const deleteCategory = async (req, res) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id)
    if (!deleted) {
      return res.status(404).json({ message: 'Categoría no encontrada' })
    }
    res.json({ message: 'Categoría eliminada correctamente', id: req.params.id })
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar categoría', error: error.message })
  }
}
