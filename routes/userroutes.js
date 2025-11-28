import express from 'express';
import { 
  SignUp, 
  SignIn, 
  getUserProfile, 
} from '../controller/user.Controller.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/signup', SignUp);
router.post('/signin', SignIn);
router.get('/getprofile', protect, getUserProfile);

export default router;