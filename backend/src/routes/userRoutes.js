const express = require('express');

const {
  getUsers,
  createUserByAdmin,
  updateUserRole,
  updateUserStatus,
  approveUser,
  deleteUser,
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/', getUsers);
router.post('/', createUserByAdmin);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/status', updateUserStatus);
router.patch('/:id/approve', approveUser);
router.delete('/:id', deleteUser);

module.exports = router;