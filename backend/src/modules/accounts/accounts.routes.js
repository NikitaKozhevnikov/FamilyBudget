import { Router } from 'express'
import { createAccount, updateAccount, archiveAccount } from './accounts.controller.js'
import { authMiddleware } from '../../common/middleware/auth.middleware.js'

const router = Router()

router.use(authMiddleware)
router.post('/', createAccount)
router.put('/:id', updateAccount)
router.patch('/:id/archive', archiveAccount)

export default router
