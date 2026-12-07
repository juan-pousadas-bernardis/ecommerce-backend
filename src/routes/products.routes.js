import { Router } from 'express'
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/products.controller.js'
import { verifyToken } from '../middlewares/auth.middleware.js'
import { requireAdmin } from '../middlewares/admin.middleware.js'
import { upload } from '../middlewares/upload.middleware.js'

const router = Router()

router.get('/', getAllProducts)
router.get('/:id', getProductById)
router.post('/', verifyToken, requireAdmin, upload.single('image'), createProduct)
router.put('/:id', verifyToken, requireAdmin, upload.single('image'), updateProduct)
router.delete('/:id', verifyToken, requireAdmin, deleteProduct)

export default router
