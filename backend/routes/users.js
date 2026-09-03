const express = require('express');
const router = express.Router();
const { getUsers, getUserById, createUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getUsers).post(authorize('ADMIN', 'MANAGER'), createUser);
router.route('/:id').get(getUserById).put(authorize('ADMIN', 'MANAGER'), updateUser).delete(authorize('ADMIN'), deleteUser);

module.exports = router;