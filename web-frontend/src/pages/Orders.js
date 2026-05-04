import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyOrders, updateOrderStatus } from '../services/order.service';
import { useAuth } from '../hooks/useAuth';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedOrders, setSelectedOrders] = useState([]);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const res = await getMyOrders();
            setOrders(res.data);
            setError(null);
        } catch (err) {
            console.error('Error loading orders:', err);
            setError(err.response?.data?.message || 'Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const handleStatus = async (orderId, status) => {
        try {
            await updateOrderStatus(orderId, status);
            loadOrders();
        } catch (err) {
            console.error('Error updating order:', err);
            alert('Failed to update order status');
        }
    };

    const toggleSelectOrder = (orderId) => {
        setSelectedOrders(prev => 
            prev.includes(orderId) 
                ? prev.filter(id => id !== orderId)
                : [...prev, orderId]
        );
    };

    const selectAllOrders = () => {
        const pendingOrderIds = orders.filter(o => o.status === 'pending').map(o => o.id);
        setSelectedOrders(pendingOrderIds);
    };

    const clearSelection = () => {
        setSelectedOrders([]);
    };

    const getSelectedOrdersDetails = () => {
        const selected = orders.filter(o => selectedOrders.includes(o.id));
        const totalAmount = selected.reduce((sum, o) => sum + parseFloat(o.total_price), 0);
        const totalQuantity = selected.reduce((sum, o) => sum + o.quantity, 0);
        return { selected, totalAmount, totalQuantity };
    };

    const handlePaySelected = () => {
        const { selected, totalAmount } = getSelectedOrdersDetails();
        if (selected.length === 0) {
            alert('Please select at least one order to pay');
            return;
        }
        
        // Create a combined order object for payment
        const combinedOrder = {
            id: 'combined_' + Date.now(),
            product_name: selected.length + ' items',
            quantity: selected.reduce((sum, o) => sum + o.quantity, 0),
            total_price: totalAmount,
            farmer_name: 'Multiple Farmers',
            status: 'pending',
            items: selected
        };
        
        navigate('/payment-flow', { state: { order: combinedOrder, isBulkPayment: true, orderIds: selectedOrders } });
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString();
    };

    const pendingOrders = orders.filter(o => o.status === 'pending');
    const completedOrders = orders.filter(o => o.status === 'delivered');
    const totalOrders = orders.length;
    const totalSpent = orders.reduce((sum, o) => sum + parseFloat(o.total_price), 0);
    const { selected, totalAmount, totalQuantity } = getSelectedOrdersDetails();

    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading orders...</div>;
    }

    if (error) {
        return (
            <div className="text-center py-10">
                <div className="text-red-600 text-xl">Error: {error}</div>
                <button onClick={loadOrders} className="mt-4 bg-green-600 text-white px-4 py-2 rounded">Try Again</button>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4 text-green-800">My Orders</h1>
            
            {/* Order Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-blue-600">{totalOrders}</div>
                    <div className="text-gray-600">Total Orders</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-green-600">TSh {totalSpent.toLocaleString()}</div>
                    <div className="text-gray-600">Total Spent</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-yellow-600">{pendingOrders.length}</div>
                    <div className="text-gray-600">Pending Orders</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg shadow">
                    <div className="text-2xl font-bold text-purple-600">{completedOrders.length}</div>
                    <div className="text-gray-600">Completed Orders</div>
                </div>
            </div>

            {/* Bulk Payment Section */}
            {pendingOrders.length > 0 && (
                <div className="bg-green-50 p-4 rounded-lg mb-6 border border-green-200">
                    <div className="flex justify-between items-center flex-wrap gap-4">
                        <div>
                            <h3 className="font-bold text-green-800">💰 Bulk Payment</h3>
                            <p className="text-sm text-gray-600">Select multiple orders and pay together</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={selectAllOrders} className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                                Select All
                            </button>
                            <button onClick={clearSelection} className="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600">
                                Clear
                            </button>
                        </div>
                    </div>
                    
                    {selectedOrders.length > 0 && (
                        <div className="mt-3 p-3 bg-white rounded-lg">
                            <div className="flex justify-between items-center">
                                <div>
                                    <span className="font-bold">{selectedOrders.length} order(s) selected</span>
                                    <span className="ml-4 text-gray-600">Total: <span className="font-bold text-green-700">TSh {totalAmount.toLocaleString()}</span></span>
                                    <span className="ml-4 text-gray-600">Total Quantity: {totalQuantity} kg</span>
                                </div>
                                <button
                                    onClick={handlePaySelected}
                                    className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700"
                                >
                                    Pay Selected ({selectedOrders.length})
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {orders.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">No orders yet</p>
                    <p className="text-sm text-gray-400 mt-2">
                        <a href="/buyer" className="text-green-600">Browse products</a> to place your first order
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-green-600 text-white">
                                <th className="p-3 text-left">Select</th>
                                <th className="p-3 text-left">Order ID</th>
                                <th className="p-3 text-left">Product</th>
                                <th className="p-3 text-left">Quantity</th>
                                <th className="p-3 text-left">Total Price</th>
                                <th className="p-3 text-left">Status</th>
                                <th className="p-3 text-left">Order Date</th>
                                {user?.role === 'farmer' && <th className="p-3 text-left">Action</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(orderItem => (
                                <tr key={orderItem.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3">
                                        {orderItem.status === 'pending' && (
                                            <input
                                                type="checkbox"
                                                checked={selectedOrders.includes(orderItem.id)}
                                                onChange={() => toggleSelectOrder(orderItem.id)}
                                                className="w-4 h-4 text-green-600"
                                            />
                                        )}
                                    </td>
                                    <td className="p-3">#{orderItem.id}</td>
                                    <td className="p-3 font-semibold">{orderItem.product_name}</td>
                                    <td className="p-3">{orderItem.quantity} kg</td>
                                    <td className="p-3 font-bold text-green-600">TSh {parseFloat(orderItem.total_price).toLocaleString()}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded text-xs font-semibold
                                            ${orderItem.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : ''}
                                            ${orderItem.status === 'confirmed' ? 'bg-blue-100 text-blue-700' : ''}
                                            ${orderItem.status === 'shipped' ? 'bg-purple-100 text-purple-700' : ''}
                                            ${orderItem.status === 'delivered' ? 'bg-green-100 text-green-700' : ''}
                                            ${orderItem.status === 'cancelled' ? 'bg-red-100 text-red-700' : ''}
                                        `}>
                                            {orderItem.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="p-3 text-sm">{formatDate(orderItem.order_date)}</td>
                                    {user?.role === 'farmer' && (
                                        <td className="p-3">
                                            <select 
                                                onChange={e => handleStatus(orderItem.id, e.target.value)} 
                                                value={orderItem.status}
                                                className="border rounded p-1 text-sm"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="confirmed">Confirm</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                                <option value="cancelled">Cancel</option>
                                            </select>
                                        </td>
                                    )}
                                 </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="bg-gray-100 font-bold">
                                <td colSpan="4" className="p-3 text-right">GRAND TOTAL:</td>
                                <td className="p-3 text-green-700 text-lg">TSh {totalSpent.toLocaleString()}</td>
                                <td colSpan="2"></td>
                             </tr>
                        </tfoot>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Orders;