import { Router } from 'express'
import authRoutes from './modules/auth/auth.routes.js'
import groupRoutes from './modules/groups/groups.routes.js'
import accountRoutes from './modules/accounts/accounts.routes.js'
import transactionRoutes from './modules/transactions/transactions.routes.js'
import goalRoutes from './modules/goals/goals.routes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/groups', groupRoutes)
router.use('/accounts', accountRoutes)
router.use('/transactions', transactionRoutes)
router.use('/goals', goalRoutes)

export default router