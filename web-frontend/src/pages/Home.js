import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import API from '../services/api';

const Home = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalFarmers: 0,
        totalBuyers: 0,
        totalOrders: 0
    });
    const [recentProducts, setRecentProducts] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [productsRes, farmersRes, buyersRes, ordersRes] = await Promise.all([
                API.get('/products'),
                API.get('/users/farmers'),
                API.get('/users'),
                API.get('/orders/my').catch(() => ({ data: [] }))
            ]);
            
            setStats({
                totalProducts: productsRes.data.length,
                totalFarmers: farmersRes.data.length,
                totalBuyers: buyersRes.data.filter(u => u.role === 'buyer').length,
                totalOrders: ordersRes.data?.length || 0
            });
            
            setRecentProducts(productsRes.data.slice(0, 6));
            setRecentOrders(ordersRes.data?.slice(0, 3) || []);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        }
    };

    // Dashboard menu items
    const menuItems = [
        { icon: '🌾', title: 'Products', description: 'Browse agricultural products', color: 'bg-green-500', link: '/products' },
        { icon: '📍', title: 'Regions', description: 'Explore by region', color: 'bg-blue-500', link: '/products' },
        { icon: '👨‍🌾', title: 'Farmers', description: 'Meet our farmers', color: 'bg-yellow-600', link: '/products' },
        { icon: '🛒', title: 'Marketplace', description: 'Shop fresh produce', color: 'bg-purple-500', link: '/buyer' },
        { icon: '📦', title: 'Orders', description: 'Track your orders', color: 'bg-orange-500', link: '/orders' },
        { icon: '💬', title: 'Messages', description: 'Chat with farmers', color: 'bg-indigo-500', link: '/messages' },
        { icon: '💰', title: 'Payments', description: 'Make secure payments', color: 'bg-teal-500', link: '/payment-flow' },
        { icon: '📊', title: 'Dashboard', description: 'View your stats', color: 'bg-pink-500', link: user?.role === 'farmer' ? '/farmer' : '/buyer' },
        { icon: '👤', title: 'Profile', description: 'Manage your account', color: 'bg-gray-500', link: '/profile' },
        { icon: '❓', title: 'Help', description: 'Support & FAQ', color: 'bg-red-500', link: '/help' }
    ];

    // Specialized Markets
    const specializedMarkets = [
        { icon: '🌽', name: 'Maize', product: 'Maize Market' },
        { icon: '🫘', name: 'Beans', product: 'Beans Market' },
        { icon: '☕', name: 'Coffee', product: 'Coffee Market' },
        { icon: '🍚', name: 'Rice', product: 'Rice Market' },
        { icon: '🥔', name: 'Potatoes', product: 'Potato Market' },
        { icon: '🍅', name: 'Tomatoes', product: 'Tomato Market' },
        { icon: '🍌', name: 'Fruits', product: 'Fruits Market' },
        { icon: '🥬', name: 'Vegetables', product: 'Vegetables Market' }
    ];

    return (
        <div className="dashboard-home">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-green-700 to-green-800 text-white rounded-2xl p-6 mb-6">
                <div>
                    <h1 className="text-2xl font-bold">
                        Habari, {user?.name?.split(' ')[0] || 'Mgeni'}! 👋
                    </h1>
                    <p className="text-green-100 mt-1">
                        Karibu kwenye Kioo cha Soko - Direct farmers marketplace
                    </p>
                </div>
            </div>

            {/* Quick Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-green-500 hover:shadow-md transition">
                    <div className="text-3xl mb-2">🌾</div>
                    <div className="text-2xl font-bold text-gray-800">{stats.totalProducts}</div>
                    <div className="text-sm text-gray-500">Products Available</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-blue-500 hover:shadow-md transition">
                    <div className="text-3xl mb-2">👨‍🌾</div>
                    <div className="text-2xl font-bold text-gray-800">{stats.totalFarmers}</div>
                    <div className="text-sm text-gray-500">Active Farmers</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-yellow-500 hover:shadow-md transition">
                    <div className="text-3xl mb-2">🛒</div>
                    <div className="text-2xl font-bold text-gray-800">{stats.totalBuyers}</div>
                    <div className="text-sm text-gray-500">Buyers</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-purple-500 hover:shadow-md transition">
                    <div className="text-3xl mb-2">📦</div>
                    <div className="text-2xl font-bold text-gray-800">{stats.totalOrders}</div>
                    <div className="text-sm text-gray-500">Orders Completed</div>
                </div>
            </div>

            {/* Specialized Markets Section */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-3">
                    <h2 className="text-lg font-semibold text-gray-700">🔥 Specialized Markets</h2>
                    <Link to="/markets" className="text-green-600 text-sm hover:underline">View all markets →</Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                    {specializedMarkets.map((market, idx) => (
                        <Link
                            key={idx}
                            to="/markets"
                            className="bg-white rounded-xl p-3 text-center hover:shadow-md transition border border-gray-100"
                        >
                            <div className="text-4xl mb-2">{market.icon}</div>
                            <div className="font-medium text-gray-800 text-sm">{market.name}</div>
                            <div className="text-xs text-gray-400">{market.product}</div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Main Menu Grid - Services */}
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-700 mb-3">Services</h2>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {menuItems.map((item, index) => (
                        <Link
                            key={index}
                            to={item.link}
                            className="bg-white rounded-xl p-4 text-center hover:shadow-lg transition-shadow border border-gray-100"
                        >
                            <div className={`w-14 h-14 ${item.color} rounded-xl flex items-center justify-center text-2xl mx-auto mb-2`}>
                                {item.icon}
                            </div>
                            <div className="font-medium text-gray-800 text-sm">{item.title}</div>
                            <div className="text-xs text-gray-400 mt-1">{item.description}</div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Recent Products Section */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-3">
                    <h2 className="text-lg font-semibold text-gray-700">Latest Products</h2>
                    <Link to="/products" className="text-green-600 text-sm hover:underline">View all →</Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {recentProducts.slice(0, 6).map(product => (
                        <Link
                            key={product.id}
                            to={`/product/${product.id}`}
                            className="bg-white rounded-xl p-3 text-center hover:shadow-md transition border border-gray-100"
                        >
                            <div className="w-full h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg mb-2 flex items-center justify-center text-3xl">
                                🌾
                            </div>
                            <div className="font-medium text-gray-800 text-sm truncate">{product.name}</div>
                            <div className="text-green-600 font-bold text-sm">TSh {parseInt(product.price).toLocaleString()}</div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Recent Orders & Quick Tips */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <div className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="text-lg font-semibold text-gray-700">Recent Orders</h2>
                        {user && <Link to="/orders" className="text-green-600 text-sm hover:underline">View all →</Link>}
                    </div>
                    {recentOrders.length === 0 ? (
                        <div className="text-center py-8 text-gray-400">
                            <div className="text-4xl mb-2">📦</div>
                            <p>No orders yet</p>
                            {!user && <p className="text-sm">Login to start shopping</p>}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {recentOrders.map(order => (
                                <div key={order.id} className="flex justify-between items-center border-b pb-2">
                                    <div>
                                        <div className="font-medium">{order.product_name}</div>
                                        <div className="text-sm text-gray-500">{order.quantity} kg</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-green-600">TSh {parseInt(order.total_price).toLocaleString()}</div>
                                        <div className={`text-xs ${order.status === 'pending' ? 'text-yellow-500' : 'text-green-500'}`}>
                                            {order.status}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Tips */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-3">Quick Tips</h2>
                    <div className="space-y-3">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-sm">✓</div>
                            <div>
                                <div className="font-medium">Fresh Produce Direct</div>
                                <div className="text-sm text-gray-500">Buy directly from farmers, no middlemen</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-sm">💰</div>
                            <div>
                                <div className="font-medium">Fair Prices</div>
                                <div className="text-sm text-gray-500">Get the best market prices for your produce</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-sm">🚚</div>
                            <div>
                                <div className="font-medium">Delivery Available</div>
                                <div className="text-sm text-gray-500">We deliver fresh produce to your doorstep</div>
                            </div>
                        </div>
                    </div>
                    
                    {!user && (
                        <div className="mt-4 pt-3 border-t border-green-200">
                            <Link to="/register" className="block text-center bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                                Join Kioo cha Soko Today
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Home;