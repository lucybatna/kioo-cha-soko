const express = require('express');
const { getProfile, getAllFarmers, getAllUsers } = require('../controllers/users.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/profile', authMiddleware, getProfile);
router.get('/farmers', getAllFarmers);
router.get('/all', authMiddleware, getAllUsers);

module.exports = router;