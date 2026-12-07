import Product from '../models/Product.model.js'

export const getAllProducts = async (req, res) => {
  try {
    const { category, search } = req.query
    const filter = {}

    if (category && category !== 'Todos') {
      filter.category = new RegExp(`^${category}$`, 'i')
    }

    if (search) {
      const regex = new RegExp(search, 'i')
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }]
    }

    const products = await Product.find(filter).sort({ createdAt: -1 })
    res.json(products)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener productos', error: error.message })
  }
}

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' })
    }
    res.json(product)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener producto', error: error.message })
  }
}

export const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, bpm, audioUrl, audrioUrl, image } = req.body

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({ message: 'Nombre, descripción, precio y categoría son obligatorios' })
    }

    const imageUrl = req.file?.path || image || '/assets/images/products/ref_img.jpg'

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category: category.trim(),
      image: imageUrl,
      stock: stock !== undefined && stock !== '' ? Number(stock) : 10,
      bpm: bpm !== undefined && bpm !== '' ? Number(bpm) : null,
      audioUrl: audioUrl || audrioUrl || ''
    })

    res.status(201).json(product)
  } catch (error) {
    res.status(500).json({ message: 'Error al crear producto', error: error.message })
  }
}

export const updateProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, bpm, audioUrl, audrioUrl, image } = req.body

    const updates = {}
    if (name !== undefined) updates.name = name.trim()
    if (description !== undefined) updates.description = description.trim()
    if (price !== undefined) updates.price = Number(price)
    if (category !== undefined) updates.category = category.trim()
    if (stock !== undefined && stock !== '') updates.stock = Number(stock)
    if (bpm !== undefined) updates.bpm = bpm !== '' ? Number(bpm) : null
    if (audioUrl !== undefined || audrioUrl !== undefined) {
      updates.audioUrl = audioUrl ?? audrioUrl ?? ''
    }

    if (req.file?.path) {
      updates.image = req.file.path
    } else if (image) {
      updates.image = image
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    })

    if (!updated) {
      return res.status(404).json({ message: 'Producto no encontrado' })
    }

    res.json(updated)
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar producto', error: error.message })
  }
}

export const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id)
    if (!deleted) {
      return res.status(404).json({ message: 'Producto no encontrado' })
    }
    res.json({ message: 'Producto eliminado correctamente', id: req.params.id })
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar producto', error: error.message })
  }
}
