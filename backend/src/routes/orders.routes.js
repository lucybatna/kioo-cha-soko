const express = require('express');
const { createOrder, getMyOrders, updateOrderStatus } = require('../controllers/orders.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/', authMiddleware, createOrder);
router.get('/my', authMiddleware, getMyOrders);
router.put('/:id/status', authMiddleware, updateOrderStatus);

module.exports = router;