import { Router } from 'express';
import { getAllUsers, deleteUser, updateUserRole } from '../controllers/adminController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = Router();

// Apply auth & admin check to all routes in this router
router.use(verifyToken, isAdmin);

router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/role', updateUserRole);

export default router;
