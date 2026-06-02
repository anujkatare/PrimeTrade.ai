import { Router } from 'express';
import { register, login, me } from '../controllers/authController.js';
import { verifyToken } from '../middleware/auth.js';
import validate from '../middleware/validator.js';

const router = Router();

router.post('/register', validate('register'), register);
router.post('/login', validate('login'), login);
router.get('/me', verifyToken, me);

export default router;
