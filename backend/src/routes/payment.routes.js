const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const paymentController = require('../controllers/payment.controller');

const router = express.Router();

router.post('/initiate', authMiddleware, paymentController.initiatePayment);
router.post('/verify', authMiddleware, paymentController.verifyPayment);

module.exports = router;