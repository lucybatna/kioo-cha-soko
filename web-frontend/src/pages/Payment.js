import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import API from '../services/api';

const Payment = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paymentMethod, setPaymentMethod] = useState('mpesa');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [processing, setProcessing] = useState(false);
    const [verificationCode, setVerificationCode] = useState('');
    const [showVerification, setShowVerification] = useState(false);

    useEffect(() => {
        console.log('Payment page - Location state:', location.state);
        
        if (location.state?.order) {
            setOrder(location.state.order);
            setLoading(false);
        } else {
            // If no order in state, fetch the latest pending order
            fetchLatestOrder();
        }
    }, [location]);

    const fetchLatestOrder = async () => {
        try {
            const res = await API.get('/orders/my');
            const pendingOrders = res.data.filter(o => o.status === 'pending');
            if (pendingOrders.length > 0) {
                setOrder(pendingOrders[0]);
            } else {
                alert('No pending orders found. Please place an order first.');
                navigate('/buyer');
            }
            setLoading(false);
        } catch (err) {
            console.error('Error fetching orders:', err);
            alert('Failed to load order details');
            navigate('/orders');
        }
    };

    const handlePayment = async () => {
        if (!phoneNumber) {
            alert('Please enter your phone number');
            return;
        }

        setProcessing(true);

        try {
            // Simulate sending verification code
            // In production, this would call actual payment API
            setTimeout(() => {
                setShowVerification(true);
                alert(`Verification code sent to +255${phoneNumber}`);
                setProcessing(false);
            }, 1500);
        } catch (err) {
            console.error('Payment error:', err);
            alert('Payment failed. Please try again.');
            setProcessing(false);
        }
    };

    const handleVerification = async () => {
        if (!verificationCode || verificationCode.length !== 6) {
            alert('Please enter the 6-digit verification code');
            return;
        }

        setProcessing(true);

        try {
            // Simulate payment verification
            setTimeout(async () => {
                // Update order status to confirmed
                if (order) {
                    await API.put(`/orders/${order.id}/status`, { status: 'confirmed' });
                }
                
                alert(`✅ Payment successful! TSh ${parseFloat(order.total_price).toLocaleString()} has been paid.`);
                navigate('/orders');
            }, 1500);
        } catch (err) {
            console.error('Verification error:', err);
            alert('Verification failed. Please try again.');
            setProcessing(false);
        }
    };

    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading payment details...</div>;
    }

    if (!order) {
        return (
            <div className="text-center py-10">
                <p className="text-red-600">No order found for payment.</p>
                <button onClick={() => navigate('/buyer')} className="mt-4 bg-green-600 text-white px-6 py-2 rounded">
                    Browse Products
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-green-800 mb-6">💳 Complete Payment</h1>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                {/* Order Summary */}
                <div className="p-6 border-b">
                    <h2 className="text-lg font-bold text-gray-700 mb-4">Order Summary</h2>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Order ID:</span>
                            <span className="font-medium">#{order.id}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Product:</span>
                            <span className="font-medium">{order.product_name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Quantity:</span>
                            <span className="font-medium">{order.quantity} kg</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Farmer:</span>
                            <span className="font-medium">{order.farmer_name || 'Kioo cha Soko'}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t mt-2">
                            <span className="text-lg font-bold">Total Amount:</span>
                            <span className="text-xl font-bold text-green-700">
                                TSh {parseFloat(order.total_price).toLocaleString()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Payment Methods */}
                <div className="p-6 border-b">
                    <h2 className="text-lg font-bold text-gray-700 mb-4">Select Payment Method</h2>
                    
                    <div className="space-y-3">
                        <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition">
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="mpesa"
                                checked={paymentMethod === 'mpesa'}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="w-4 h-4 text-green-600"
                            />
                            <div className="flex-1">
                                <span className="font-medium">📱 M-Pesa</span>
                                <p className="text-xs text-gray-500">Pay using Vodacom M-Pesa</p>
                            </div>
                        </label>
                        
                        <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition">
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="airtel"
                                checked={paymentMethod === 'airtel'}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="w-4 h-4 text-green-600"
                            />
                            <div className="flex-1">
                                <span className="font-medium">📱 Airtel Money</span>
                                <p className="text-xs text-gray-500">Pay using Airtel Money</p>
                            </div>
                        </label>
                        
                        <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition">
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="tigo"
                                checked={paymentMethod === 'tigo'}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="w-4 h-4 text-green-600"
                            />
                            <div className="flex-1">
                                <span className="font-medium">📱 Tigo Pesa</span>
                                <p className="text-xs text-gray-500">Pay using Tigo Pesa</p>
                            </div>
                        </label>
                        
                        <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition">
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="halopesa"
                                checked={paymentMethod === 'halopesa'}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="w-4 h-4 text-green-600"
                            />
                            <div className="flex-1">
                                <span className="font-medium">📱 HaloPesa</span>
                                <p className="text-xs text-gray-500">Pay using HaloPesa</p>
                            </div>
                        </label>
                        
                        <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition">
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="bank"
                                checked={paymentMethod === 'bank'}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="w-4 h-4 text-green-600"
                            />
                            <div className="flex-1">
                                <span className="font-medium">🏦 Bank Transfer</span>
                                <p className="text-xs text-gray-500">CRDB, NMB, NBC, or other banks</p>
                            </div>
                        </label>
                    </div>
                </div>

                {/* Phone Number Input */}
                {paymentMethod !== 'bank' && !showVerification && (
                    <div className="p-6 border-b">
                        <label className="block text-gray-700 font-medium mb-2">Phone Number</label>
                        <div className="flex">
                            <span className="bg-gray-100 px-3 py-2 border rounded-l">+255</span>
                            <input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="712345678"
                                className="flex-1 p-2 border rounded-r focus:outline-none focus:border-green-500"
                            />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Enter the number registered with your mobile money account</p>
                    </div>
                )}

                {/* Bank Transfer Details */}
                {paymentMethod === 'bank' && !showVerification && (
                    <div className="p-6 border-b">
                        <h3 className="font-bold text-gray-700 mb-3">Bank Account Details</h3>
                        <div className="bg-yellow-50 p-4 rounded-lg space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Bank Name:</span>
                                <span className="font-medium">CRDB / NMB / NBC</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Account Name:</span>
                                <span className="font-medium">Kioo cha Soko Enterprises</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Account Number:</span>
                                <span className="font-medium">01-2034567890</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Reference:</span>
                                <span className="font-medium">Order #{order.id}</span>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowVerification(true)}
                            className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                        >
                            I have made the transfer
                        </button>
                    </div>
                )}

                {/* Verification Section */}
                {showVerification && (
                    <div className="p-6 border-b">
                        <h3 className="font-bold text-gray-700 mb-3">Verification Code</h3>
                        <p className="text-sm text-gray-500 mb-3">
                            Enter the 6-digit verification code sent to your phone
                        </p>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                placeholder="000000"
                                maxLength="6"
                                className="flex-1 p-3 text-center text-lg border rounded focus:outline-none focus:border-green-500"
                            />
                            <button
                                onClick={handleVerification}
                                disabled={processing}
                                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
                            >
                                {processing ? 'Verifying...' : 'Verify'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Payment Button */}
                {!showVerification && paymentMethod !== 'bank' && (
                    <div className="p-6">
                        <button
                            onClick={handlePayment}
                            disabled={processing}
                            className="w-full bg-green-600 text-white py-3 rounded-lg font-bold text-lg hover:bg-green-700 disabled:bg-gray-400 transition"
                        >
                            {processing ? 'Processing...' : `Pay TSh ${parseFloat(order.total_price).toLocaleString()}`}
                        </button>
                    </div>
                )}

                {/* Cancel Button */}
                <div className="p-6 pt-0">
                    <button
                        onClick={() => navigate('/orders')}
                        className="w-full text-gray-500 py-2 rounded-lg hover:text-gray-700 transition"
                    >
                        Cancel Payment
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Payment;