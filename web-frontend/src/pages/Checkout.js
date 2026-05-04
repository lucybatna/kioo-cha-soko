import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import API from '../services/api';

const Checkout = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [pickupType, setPickupType] = useState('self_pickup');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [headquarter, setHeadquarter] = useState('dar_es_salaam');

    const shippingCosts = {
        dar_es_salaam: 5000,
        arusha: 8000,
        mwanza: 10000,
        mbeya: 12000,
        kilimanjaro: 8000,
        dodoma: 7000,
        other: 15000
    };

    useEffect(() => {
        loadCart();
    }, []);

    const loadCart = () => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            setCart(JSON.parse(savedCart));
        }
        setLoading(false);
    };

    const calculateSubtotal = () => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const calculateShipping = () => {
        if (pickupType === 'self_pickup') return 0;
        return shippingCosts[headquarter] || shippingCosts.other;
    };

    const calculateTotal = () => {
        return calculateSubtotal() + calculateShipping();
    };

    const removeItem = (productId) => {
        const updatedCart = cart.filter(item => item.id !== productId);
        setCart(updatedCart);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
    };

    const handleCheckout = async () => {
        if (cart.length === 0) {
            alert('Your cart is empty');
            return;
        }

        if (pickupType === 'delivery' && !deliveryAddress.trim()) {
            alert('Please enter your delivery address');
            return;
        }

        setSubmitting(true);

        try {
            // Create orders
            for (const item of cart) {
                await API.post('/orders', {
                    product_id: item.id,
                    quantity: item.quantity
                });
            }

            // Get latest order
            const ordersRes = await API.get('/orders/my');
            const latestOrder = ordersRes.data[ordersRes.data.length - 1];

            // Clear cart
            localStorage.removeItem('cart');
            
            // Go to payment
            navigate('/payment-flow', { state: { order: latestOrder } });
            
        } catch (err) {
            console.error('Checkout error:', err);
            alert(err.response?.data?.message || 'Failed to place order');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading...</div>;
    }

    if (cart.length === 0) {
        return (
            <div className="max-w-4xl mx-auto bg-white p-8 rounded shadow text-center">
                <div className="text-6xl mb-4">🛒</div>
                <h1 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h1>
                <button onClick={() => navigate('/buyer')} className="bg-green-600 text-white px-6 py-2 rounded">
                    Browse Products
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold text-green-800 mb-6">Checkout</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-lg font-bold text-green-700 mb-4">Customer Information</h2>
                        <div className="space-y-3">
                            <input type="text" value={user?.name || ''} className="w-full p-2 border rounded bg-gray-100" disabled />
                            <input type="email" value={user?.email || ''} className="w-full p-2 border rounded bg-gray-100" disabled />
                            <input type="tel" value={user?.phone || ''} className="w-full p-2 border rounded bg-gray-100" disabled />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-lg font-bold text-green-700 mb-4">Delivery Information</h2>
                        
                        <select value={headquarter} onChange={(e) => setHeadquarter(e.target.value)} className="w-full p-2 border rounded mb-4">
                            <option value="dar_es_salaam">Dar es Salaam Headquarters</option>
                            <option value="arusha">Arusha Branch</option>
                            <option value="mwanza">Mwanza Branch</option>
                            <option value="mbeya">Mbeya Branch</option>
                        </select>

                        <div className="flex gap-4 mb-4">
                            <label className="flex items-center gap-2">
                                <input type="radio" value="self_pickup" checked={pickupType === 'self_pickup'} onChange={(e) => setPickupType(e.target.value)} />
                                <span>Self Pick Up (Free)</span>
                            </label>
                            <label className="flex items-center gap-2">
                                <input type="radio" value="delivery" checked={pickupType === 'delivery'} onChange={(e) => setPickupType(e.target.value)} />
                                <span>Delivery</span>
                            </label>
                        </div>

                        {pickupType === 'delivery' && (
                            <textarea value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="Enter delivery address" className="w-full p-2 border rounded" rows="3" />
                        )}
                    </div>
                </div>

                {/* Right Column - Order Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-lg shadow sticky top-4">
                        <h2 className="text-lg font-bold text-green-700 mb-4">Order Summary</h2>
                        
                        <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                            {cart.map(item => (
                                <div key={item.id} className="flex justify-between border-b pb-2">
                                    <div>
                                        <p className="font-medium">{item.name}</p>
                                        <p className="text-sm text-gray-500">TSh {item.price} x {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">TSh {(item.price * item.quantity).toLocaleString()}</p>
                                        <button onClick={() => removeItem(item.id)} className="text-red-500 text-xs">Remove</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="border-t pt-3">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>TSh {calculateSubtotal().toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Shipping</span>
                                <span>{pickupType === 'self_pickup' ? 'Free' : `TSh ${calculateShipping().toLocaleString()}`}</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t mt-2">
                                <span className="text-lg font-bold">Total</span>
                                <span className="text-lg font-bold text-green-700">TSh {calculateTotal().toLocaleString()}</span>
                            </div>
                        </div>

                        <button onClick={handleCheckout} disabled={submitting} className="mt-4 w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-400">
                            {submitting ? 'Processing...' : 'Checkout'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;