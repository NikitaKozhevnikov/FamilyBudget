import { Router } from 'express'
import { createGoal, contributeToGoal, deleteGoal } from './goals.controller.js'
import { authMiddleware } from '../../common/middleware/auth.middleware.js'

const router = Router()

router.use(authMiddleware)
router.post('/', createGoal)
router.post('/:id/contribute', contributeToGoal)
router.delete('/:id', deleteGoal)

export default router