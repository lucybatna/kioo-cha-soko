import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import API from '../services/api';

const PaymentFlow = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [step, setStep] = useState(1);
    const [paymentMethod, setPaymentMethod] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [processing, setProcessing] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [error, setError] = useState('');
    const [testCode, setTestCode] = useState('');
    const [showTestCode, setShowTestCode] = useState(false);
    
    // Bulk payment states
    const [isBulkPayment, setIsBulkPayment] = useState(false);
    const [orderIds, setOrderIds] = useState([]);
    const [bulkOrders, setBulkOrders] = useState([]);

    useEffect(() => {
        if (location.state?.order) {
            setOrder(location.state.order);
            setIsBulkPayment(location.state.isBulkPayment || false);
            setOrderIds(location.state.orderIds || []);
            setBulkOrders(location.state.bulkOrders || []);
            setLoading(false);
        } else {
            fetchLatestOrder();
        }
    }, [location]);

    const fetchLatestOrder = async () => {
        try {
            const res = await API.get('/orders/my');
            const pendingOrders = res.data.filter(o => o.status === 'pending');
            if (pendingOrders.length > 0) {
                setOrder(pendingOrders[0]);
                setIsBulkPayment(false);
            } else {
                alert('No pending orders found');
                navigate('/buyer');
            }
            setLoading(false);
        } catch (err) {
            console.error('Error:', err);
            navigate('/buyer');
        }
    };

    const handlePaymentMethodSelect = (method) => {
        setPaymentMethod(method);
        setStep(2);
        setError('');
    };

    const handleSendPayment = async () => {
        if (!phoneNumber || phoneNumber.length < 9) {
            setError('Please enter a valid phone number');
            return;
        }

        setProcessing(true);
        setError('');

        try {
            let response;
            
            if (isBulkPayment && orderIds.length > 0) {
                // Bulk payment - send total amount
                response = await API.post('/payment/initiate', {
                    orderId: 'bulk_' + Date.now(),
                    amount: order.total_price,
                    method: paymentMethod,
                    phoneNumber: `255${phoneNumber}`,
                    farmerName: 'Multiple Farmers',
                    isBulk: true,
                    orderIds: orderIds
                });
            } else {
                // Single payment
                response = await API.post('/payment/initiate', {
                    orderId: order.id,
                    amount: order.total_price,
                    method: paymentMethod,
                    phoneNumber: `255${phoneNumber}`,
                    farmerName: order.farmer_name || 'Kioo cha Soko'
                });
            }

            if (response.data.success) {
                setTransactionId(response.data.transactionId);
                if (response.data.testCode) {
                    setTestCode(response.data.testCode);
                    setShowTestCode(true);
                }
                setStep(3);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Payment initiation failed');
        } finally {
            setProcessing(false);
        }
    };

    const handleVerifyCode = async () => {
        if (!verificationCode || verificationCode.length < 4) {
            setError('Please enter the verification code');
            return;
        }

        setProcessing(true);
        setError('');

        try {
            if (isBulkPayment && orderIds.length > 0) {
                // Update all selected orders to confirmed
                for (const orderId of orderIds) {
                    await API.put(`/orders/${orderId}/status`, { status: 'confirmed' });
                }
                setStep(4);
                setTimeout(() => {
                    navigate('/orders');
                }, 3000);
            } else {
                const response = await API.post('/payment/verify', {
                    orderId: order.id,
                    transactionId: transactionId,
                    pin: verificationCode,
                    phoneNumber: `255${phoneNumber}`,
                    method: paymentMethod
                });

                if (response.data.success) {
                    setStep(4);
                    setTimeout(() => {
                        navigate('/orders');
                    }, 3000);
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid verification code');
        } finally {
            setProcessing(false);
        }
    };

    const calculateTotalAmount = () => {
        if (isBulkPayment && bulkOrders.length > 0) {
            return bulkOrders.reduce((sum, o) => sum + parseFloat(o.total_price), 0);
        }
        return order?.total_price || 0;
    };

    const getOrderSummaryText = () => {
        if (isBulkPayment && orderIds.length > 0) {
            return `${orderIds.length} items (Multiple Farmers)`;
        }
        return order?.product_name || 'Unknown Product';
    };

    const getQuantityText = () => {
        if (isBulkPayment && bulkOrders.length > 0) {
            return bulkOrders.reduce((sum, o) => sum + o.quantity, 0) + ' kg total';
        }
        return order?.quantity + ' kg';
    };

    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading...</div>;
    }

    return (
        <div className="max-w-md mx-auto">
            {/* Progress Steps */}
            <div className="flex items-center justify-between mb-8">
                <div className={`step ${step >= 1 ? 'active' : ''}`}>
                    <div className="step-number">1</div>
                    <div className="step-label">Method</div>
                </div>
                <div className={`step-line ${step >= 2 ? 'active' : ''}`}></div>
                <div className={`step ${step >= 2 ? 'active' : ''}`}>
                    <div className="step-number">2</div>
                    <div className="step-label">Details</div>
                </div>
                <div className={`step-line ${step >= 3 ? 'active' : ''}`}></div>
                <div className={`step ${step >= 3 ? 'active' : ''}`}>
                    <div className="step-number">3</div>
                    <div className="step-label">Verify</div>
                </div>
                <div className={`step-line ${step >= 4 ? 'active' : ''}`}></div>
                <div className={`step ${step >= 4 ? 'active' : ''}`}>
                    <div className="step-number">4</div>
                    <div className="step-label">Done</div>
                </div>
            </div>

            {/* Step 1: Select Payment Method */}
            {step === 1 && (
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold text-green-800 mb-4">Select Payment Method</h2>
                    
                    {isBulkPayment && (
                        <div className="bg-blue-50 p-3 rounded-lg mb-4">
                            <p className="text-sm text-blue-700 font-medium">
                                💰 Bulk Payment: {orderIds.length} orders selected
                            </p>
                        </div>
                    )}
                    
                    <div className="space-y-3">
                        {[
                            { id: 'mpesa', name: 'M-Pesa', icon: '📱', desc: 'Pay using Vodacom M-Pesa' },
                            { id: 'airtel', name: 'Airtel Money', icon: '📱', desc: 'Pay using Airtel Money' },
                            { id: 'tigo', name: 'Tigo Pesa', icon: '📱', desc: 'Pay using Tigo Pesa' },
                            { id: 'halopesa', name: 'HaloPesa', icon: '📱', desc: 'Pay using HaloPesa' },
                            { id: 'crdb', name: 'CRDB Bank', icon: '🏦', desc: 'Pay via CRDB Bank' },
                            { id: 'nmb', name: 'NMB Bank', icon: '🏦', desc: 'Pay via NMB Bank' }
                        ].map(method => (
                            <button
                                key={method.id}
                                onClick={() => handlePaymentMethodSelect(method.id)}
                                className="w-full flex items-center gap-4 p-4 border rounded-lg hover:bg-green-50 transition"
                            >
                                <span className="text-3xl">{method.icon}</span>
                                <div className="flex-1 text-left">
                                    <div className="font-bold">{method.name}</div>
                                    <div className="text-sm text-gray-500">{method.desc}</div>
                                </div>
                                <span className="text-green-600">→</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Step 2: Enter Phone Number */}
            {step === 2 && (
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold text-green-800 mb-4">Payment Details</h2>

                    {/* Order Summary */}
                    <div className="bg-gray-50 p-4 rounded-lg mb-4">
                        <h3 className="font-bold text-gray-700 mb-2">
                            {isBulkPayment ? 'Bulk Order Summary' : 'Order Summary'}
                        </h3>
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                                <span>Items:</span>
                                <span className="font-medium">{getOrderSummaryText()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Quantity:</span>
                                <span className="font-medium">{getQuantityText()}</span>
                            </div>
                            <div className="flex justify-between border-t pt-2 mt-2">
                                <span className="font-bold">Total Amount:</span>
                                <span className="font-bold text-green-700 text-lg">
                                    TSh {parseFloat(calculateTotalAmount()).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Receiver Info */}
                    <div className="bg-yellow-50 p-4 rounded-lg mb-4">
                        <p className="text-sm text-yellow-700">
                            {isBulkPayment 
                                ? `You are making a bulk payment to multiple farmers. Total amount: TSh ${parseFloat(calculateTotalAmount()).toLocaleString()}`
                                : `You are sending money to: ${order?.farmer_name || 'Kioo cha Soko'}`
                            }
                        </p>
                    </div>

                    {/* Phone Input */}
                    <div className="mb-4">
                        <label className="block text-gray-700 font-medium mb-2">Phone Number</label>
                        <div className="flex">
                            <span className="bg-gray-100 px-3 py-2 border rounded-l">+255</span>
                            <input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                                placeholder="712345678"
                                className="flex-1 p-2 border rounded-r focus:outline-none focus:border-green-500"
                            />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Enter the phone number registered with your mobile money account</p>
                    </div>

                    {error && (
                        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    <button
                        onClick={handleSendPayment}
                        disabled={processing}
                        className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-400 transition"
                    >
                        {processing ? 'Processing...' : `Continue to Pay TSh ${parseFloat(calculateTotalAmount()).toLocaleString()}`}
                    </button>
                </div>
            )}

            {/* Step 3: Enter Verification Code */}
            {step === 3 && (
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold text-green-800 mb-4">Enter Verification Code</h2>

                    <p className="text-gray-600 mb-4">
                        Enter the 6-digit code sent to +255{phoneNumber}
                    </p>

                    {showTestCode && (
                        <div className="bg-yellow-100 border border-yellow-400 p-3 rounded-lg mb-4 text-center">
                            <p className="text-sm text-yellow-800 font-bold">⚠️ TEST MODE</p>
                            <p className="text-2xl font-mono font-bold text-green-700">{testCode}</p>
                            <p className="text-xs text-gray-600">Enter this code to complete payment</p>
                        </div>
                    )}

                    <input
                        type="text"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 6-digit code"
                        maxLength="6"
                        className="w-full p-3 text-center text-2xl border rounded-lg focus:outline-none focus:border-green-500 mb-4"
                    />

                    {error && (
                        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    <button
                        onClick={handleVerifyCode}
                        disabled={processing}
                        className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-400 transition"
                    >
                        {processing ? 'Verifying...' : 'Verify Payment'}
                    </button>
                </div>
            )}

            {/* Step 4: Success */}
            {step === 4 && (
                <div className="bg-white rounded-lg shadow p-6 text-center">
                    <div className="text-6xl mb-4">✅</div>
                    <h2 className="text-2xl font-bold text-green-800 mb-2">Payment Successful!</h2>
                    <p className="text-gray-600 mb-4">
                        Your payment of <span className="font-bold text-green-700">TSh {parseFloat(calculateTotalAmount()).toLocaleString()}</span> has been sent successfully.
                    </p>
                    {isBulkPayment && (
                        <p className="text-sm text-gray-500 mb-2">
                            {orderIds.length} orders have been confirmed.
                        </p>
                    )}
                    <p className="text-sm text-gray-500">
                        Redirecting to orders page...
                    </p>
                </div>
            )}
        </div>
    );
};

export default PaymentFlow;