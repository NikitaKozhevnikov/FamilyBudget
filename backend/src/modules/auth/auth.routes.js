import { Router } from 'express'
import { register, login, getSession } from './auth.controller.js'
import { authMiddleware } from '../../common/middleware/auth.middleware.js'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.get('/session', authMiddleware, getSession)

export default router
