import { Router } from 'express'
import { createTransaction, updateTransaction, deleteTransaction } from './transactions.controller.js'
import { authMiddleware } from '../../common/middleware/auth.middleware.js'

const router = Router()

router.use(authMiddleware)
router.post('/', createTransaction)
router.put('/:id', updateTransaction)
router.delete('/:id', deleteTransaction)

export default router
