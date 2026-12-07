import { Router } from 'express'
import {
  getAllUsers,
  getUserById,
  createUser,
  loginUser,
  updateUser,
  deleteUser
} from '../controllers/users.controller.js'
import { verifyToken } from '../middlewares/auth.middleware.js'
import { requireAdmin } from '../middlewares/admin.middleware.js'
import { upload } from '../middlewares/upload.middleware.js'

const router = Router()

router.get('/', verifyToken, requireAdmin, getAllUsers)
router.get('/:id', verifyToken, getUserById)
router.post('/', upload.single('image'), createUser)
router.post('/login', loginUser)
router.put('/:id', verifyToken, upload.single('image'), updateUser)
router.delete('/:id', verifyToken, requireAdmin, deleteUser)

export default router
