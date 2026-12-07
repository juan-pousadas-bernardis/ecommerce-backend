import Order from '../models/Order.model.js'

export const getOrders = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user.id }
    const orders = await Order.find(filter)
      .populate('userId', 'name email')
      .populate('items.productId', 'name price image')
      .sort({ createdAt: -1 })

    res.json(orders)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener órdenes', error: error.message })
  }
}

export const createOrder = async (req, res) => {
  try {
    const { items, total } = req.body

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'La orden debe contener al menos un producto' })
    }

    const normalizedItems = items.map((item) => ({
      productId: item.productId || item._id || item.id,
      name: item.name || item.title || '',
      price: Number(item.price ?? item.unit_price ?? 0),
      quantity: Number(item.quantity || 1),
      image: item.image || ''
    }))

    const computedTotal =
      total !== undefined
        ? Number(total)
        : normalizedItems.reduce((acc, item) => acc + item.price * item.quantity, 0)

    const order = await Order.create({
      items: normalizedItems,
      total: computedTotal,
      userId: req.user.id
    })

    res.status(201).json(order)
  } catch (error) {
    res.status(500).json({ message: 'Error al crear la orden', error: error.message })
  }
}
