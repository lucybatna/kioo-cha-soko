const db = require('../utils/db');
const { sendVerificationCode, sendPaymentConfirmation, sendOrderNotification, generateVerificationCode } = require('../utils/sms');

// Initiate payment
exports.initiatePayment = async (req, res) => {
    console.log('=== INITIATE PAYMENT ===');
    console.log('Request body:', req.body);
    
    const { orderId, amount, method, phoneNumber, farmerName } = req.body;
    
    if (!orderId || !amount || !method || !phoneNumber) {
        return res.status(400).json({ 
            success: false, 
            message: 'Missing required fields: orderId, amount, method, phoneNumber' 
        });
    }
    
    try {
        const verificationCode = generateVerificationCode();
        const transactionId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 8).toUpperCase();
        
        console.log('Transaction ID:', transactionId);
        console.log('Verification Code:', verificationCode);
        
        // Save payment record
        await db.query(
            `INSERT INTO payments (order_id, amount, method, phone_number, transaction_id, verification_code, status) 
             VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
            [orderId, amount, method, phoneNumber, transactionId, verificationCode]
        );
        
        // Send verification code
        const smsResult = await sendVerificationCode(phoneNumber, verificationCode);
        
        res.json({ 
            success: true, 
            transactionId,
            requiresVerification: true,
            message: `Verification code sent to ${phoneNumber}`,
            testCode: smsResult.testCode
        });
        
    } catch (err) {
        console.error('Payment initiation error:', err);
        res.status(500).json({ success: false, message: err.message });
    }
};

// Verify payment
exports.verifyPayment = async (req, res) => {
    console.log('=== VERIFY PAYMENT ===');
    console.log('Request body:', req.body);
    
    const { orderId, transactionId, pin, phoneNumber } = req.body;
    
    if (!orderId || !transactionId || !pin) {
        return res.status(400).json({ 
            success: false, 
            message: 'Missing required fields: orderId, transactionId, pin' 
        });
    }
    
    try {
        const [payments] = await db.query(
            'SELECT verification_code, amount FROM payments WHERE transaction_id = ? AND status = "pending"',
            [transactionId]
        );
        
        if (payments.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid transaction' });
        }
        
        if (pin !== payments[0].verification_code) {
            return res.status(400).json({ success: false, message: 'Invalid verification code' });
        }
        
        // Update payment status
        await db.query(
            `UPDATE payments SET status = 'completed', verified_at = NOW() WHERE transaction_id = ?`,
            [transactionId]
        );
        
        await db.query(`UPDATE orders SET status = 'confirmed' WHERE id = ?`, [orderId]);
        
        // Get order details for notifications
        const [order] = await db.query(
            `SELECT o.*, p.name as product_name, u.name as farmer_name, u.phone as farmer_phone 
             FROM orders o
             JOIN products p ON o.product_id = p.id
             JOIN users u ON p.farmer_id = u.id
             WHERE o.id = ?`,
            [orderId]
        );
        
        if (order.length > 0) {
            await sendPaymentConfirmation(phoneNumber, payments[0].amount, order[0].farmer_name, orderId);
            await sendOrderNotification(
                order[0].farmer_phone,
                req.user.name,
                order[0].product_name,
                order[0].quantity,
                orderId
            );
        }
        
        res.json({ success: true, message: 'Payment verified successfully' });
        
    } catch (err) {
        console.error('Payment verification error:', err);
        res.status(500).json({ success: false, message: err.message });
    }
};