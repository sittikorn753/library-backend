import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../controllers/userController';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

// ทุก route ต้อง login และเป็น admin
router.use(protect);
router.use(authorize('admin'));

router.route('/').get(getAllUsers);
router.route('/:id').get(getUserById).put(updateUser).delete(deleteUser);

export default router;
