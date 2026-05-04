// SMS Utility - Complete working version

// Generate random verification code (6 digits)
const generateVerificationCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send verification code (prints to console in test mode)
const sendVerificationCode = async (phoneNumber, code) => {
    console.log(`\n=========================================`);
    console.log(`📱 [VERIFICATION CODE]`);
    console.log(`📞 Phone: ${phoneNumber}`);
    console.log(`🔑 Code: ${code}`);
    console.log(`=========================================\n`);
    
    // In production with real SMS API, uncomment below:
    /*
    if (process.env.SMS_ENABLED === 'true') {
        // Call your SMS provider API here
        // Example with Africa's Talking or Fast2SMS
    }
    */
    
    return { success: true, testCode: code };
};

// Send payment confirmation
const sendPaymentConfirmation = async (phoneNumber, amount, farmerName, orderId) => {
    console.log(`\n=========================================`);
    console.log(`📱 [PAYMENT CONFIRMATION]`);
    console.log(`📞 Phone: ${phoneNumber}`);
    console.log(`💰 Amount: TSh ${amount}`);
    console.log(`👨‍🌾 Farmer: ${farmerName}`);
    console.log(`🆔 Order: #${orderId}`);
    console.log(`=========================================\n`);
    return { success: true };
};

// Send order notification to farmer
const sendOrderNotification = async (farmerPhone, buyerName, productName, quantity, orderId) => {
    console.log(`\n=========================================`);
    console.log(`📱 [ORDER NOTIFICATION]`);
    console.log(`📞 Farmer Phone: ${farmerPhone}`);
    console.log(`👤 Buyer: ${buyerName}`);
    console.log(`🌾 Product: ${productName} (${quantity} kg)`);
    console.log(`🆔 Order: #${orderId}`);
    console.log(`=========================================\n`);
    return { success: true };
};

module.exports = { 
    sendVerificationCode, 
    sendPaymentConfirmation, 
    sendOrderNotification,
    generateVerificationCode
};