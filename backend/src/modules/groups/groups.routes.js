import { Router } from 'express'
import { getBudgetData, addMember, removeMember } from './groups.controller.js'
import { authMiddleware } from '../../common/middleware/auth.middleware.js'

const router = Router()

router.use(authMiddleware) //  проверка токен
router.get('/budget', getBudgetData)
router.post('/members', addMember)
router.delete('/members/:userId', removeMember)

export default router
