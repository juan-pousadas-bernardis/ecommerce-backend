import { MercadoPagoConfig, Preference, Payment } from 'mercadopago'
import Order from '../models/Order.model.js'

export const createPreference = async (req, res) => {
  try {
    const { items, orderId } = req.body

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Debes enviar al menos un ítem para procesar el pago' })
    }

    if (!process.env.MP_ACCESS_TOKEN || process.env.MP_ACCESS_TOKEN.includes('tu_access_token')) {
      return res.status(500).json({
        message: 'MP_ACCESS_TOKEN no está configurado en el servidor (.env)'
      })
    }

    const client = new MercadoPagoConfig({
      accessToken: process.env.MP_ACCESS_TOKEN
    })

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '')
    const backendUrl = (process.env.BACKEND_URL || 'http://localhost:3000').replace(/\/+$/, '')

    const preferenceBody = {
      items: items.map((item) => ({
        title: String(item.title || item.name || 'BeatShop Beat'),
        quantity: Number(item.quantity || 1),
        unit_price: Number(item.unit_price ?? item.price ?? 0),
        currency_id: item.currency_id || 'ARS'
      })),
      back_urls: {
        success: `${frontendUrl}/payment/success`,
        failure: `${frontendUrl}/payment/failure`,
        pending: `${frontendUrl}/payment/pending`
      },
      external_reference: orderId ? String(orderId) : undefined
    }

    // auto_return solo funciona correctamente en MercadoPago cuando success URL es HTTPS pública
    if (frontendUrl.startsWith('https://')) {
      preferenceBody.auto_return = 'approved'
    }

    if (backendUrl.startsWith('https://')) {
      preferenceBody.notification_url = `${backendUrl}/api/payments/webhook`
    }

    const preference = new Preference(client)
    const result = await preference.create({ body: preferenceBody })

    res.json({
      id: result.id,
      init_point: result.init_point,
      sandbox_init_point: result.sandbox_init_point
    })
  } catch (error) {
    console.error('Error al crear preferencia de MercadoPago:', error)
    res.status(500).json({
      message: 'Error al crear la preferencia de pago en MercadoPago',
      error: error.message
    })
  }
}

export const webhook = async (req, res) => {
  try {
    const type = req.body?.type || req.query?.type || req.query?.topic
    const paymentId = req.body?.data?.id || req.query?.['data.id'] || req.query?.id

    if (type === 'payment' && paymentId && process.env.MP_ACCESS_TOKEN) {
      try {
        const client = new MercadoPagoConfig({
          accessToken: process.env.MP_ACCESS_TOKEN
        })
        const paymentClient = new Payment(client)
        const paymentData = await paymentClient.get({ id: paymentId })

        if (paymentData?.external_reference) {
          const statusMap = {
            approved: 'paid',
            rejected: 'failed',
            cancelled: 'failed'
          }
          const newStatus = statusMap[paymentData.status] || 'pending'
          await Order.findByIdAndUpdate(paymentData.external_reference, {
            status: newStatus,
            paymentId: String(paymentId)
          })
        }
      } catch (mpError) {
        console.warn('No se pudo consultar el pago en MP webhook:', mpError.message)
      }
    }

    // MercadoPago requiere siempre respuesta 200 para confirmar recepción
    return res.status(200).json({ received: true })
  } catch (error) {
    console.error('Error en webhook de MercadoPago:', error.message)
    return res.status(200).json({ received: true })
  }
}
