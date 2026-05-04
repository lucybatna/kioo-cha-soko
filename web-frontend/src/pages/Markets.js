import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import API from '../services/api';

const Markets = () => {
    const { user } = useAuth();
    const [selectedMarket, setSelectedMarket] = useState('maize');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [marketStats, setMarketStats] = useState({});

    // Define all specialized markets
    const markets = [
        { 
            id: 'maize', 
            name: 'Maize Market', 
            icon: '🌽', 
            color: 'from-yellow-500 to-yellow-600',
            description: 'Tanzania\'s staple food - Buy and sell maize directly',
            products: ['Maize', 'Corn', 'White Maize', 'Yellow Maize']
        },
        { 
            id: 'beans', 
            name: 'Beans Market', 
            icon: '🫘', 
            color: 'from-red-500 to-red-600',
            description: 'Various bean varieties - Red kidney, mixed beans',
            products: ['Beans', 'Red Kidney Beans', 'Mixed Beans', 'Soya Beans']
        },
        { 
            id: 'coffee', 
            name: 'Coffee Market', 
            icon: '☕', 
            color: 'from-brown-600 to-brown-800',
            description: 'Premium Arabica and Robusta coffee beans',
            products: ['Coffee', 'Arabica Coffee', 'Robusta Coffee']
        },
        { 
            id: 'rice', 
            name: 'Rice Market', 
            icon: '🍚', 
            color: 'from-white to-gray-300',
            description: 'High quality rice from Tanzania\'s rice regions',
            products: ['Rice', 'Pishori Rice', 'Tanzania Rice']
        },
        { 
            id: 'potatoes', 
            name: 'Potato Market', 
            icon: '🥔', 
            color: 'from-yellow-300 to-yellow-500',
            description: 'Fresh Irish potatoes from highlands',
            products: ['Potatoes', 'Irish Potatoes', 'Sweet Potatoes']
        },
        { 
            id: 'tomatoes', 
            name: 'Tomato Market', 
            icon: '🍅', 
            color: 'from-red-500 to-red-600',
            description: 'Fresh tomatoes - Ripe and ready for market',
            products: ['Tomatoes', 'Fresh Tomatoes', 'Cherry Tomatoes']
        },
        { 
            id: 'fruits', 
            name: 'Fruits Market', 
            icon: '🍌', 
            color: 'from-green-400 to-green-600',
            description: 'Fresh tropical fruits - Bananas, Avocados, Oranges',
            products: ['Bananas', 'Avocado', 'Oranges', 'Mangoes', 'Pineapples']
        },
        { 
            id: 'vegetables', 
            name: 'Vegetables Market', 
            icon: '🥬', 
            color: 'from-green-500 to-green-700',
            description: 'Fresh vegetables - Onions, Cabbage, Spinach',
            products: ['Onions', 'Cabbage', 'Spinach', 'Carrots', 'Peppers']
        }
    ];

    useEffect(() => {
        loadMarketProducts();
        loadMarketStats();
    }, [selectedMarket]);

    const loadMarketProducts = async () => {
        setLoading(true);
        try {
            const res = await API.get('/products');
            const currentMarket = markets.find(m => m.id === selectedMarket);
            const filtered = res.data.filter(p => 
                currentMarket?.products.some(mp => 
                    p.name.toLowerCase().includes(mp.toLowerCase())
                )
            );
            setProducts(filtered);
        } catch (err) {
            console.error('Error loading products:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadMarketStats = async () => {
        try {
            const res = await API.get('/products');
            const stats = {};
            markets.forEach(market => {
                const count = res.data.filter(p => 
                    market.products.some(mp => p.name.toLowerCase().includes(mp.toLowerCase()))
                ).length;
                stats[market.id] = count;
            });
            setMarketStats(stats);
        } catch (err) {
            console.error('Error loading stats:', err);
        }
    };

    const getImageUrl = (imageUrl) => {
        if (!imageUrl) return null;
        if (imageUrl.startsWith('http')) return imageUrl;
        if (imageUrl.startsWith('/uploads/')) return `http://localhost:5000${imageUrl}`;
        return imageUrl;
    };

    const currentMarket = markets.find(m => m.id === selectedMarket);

    return (
        <div className="markets-container">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-green-800 mb-2">Specialized Agricultural Markets</h1>
                <p className="text-gray-600">Direct access to specific product markets - No middlemen, best prices</p>
            </div>

            {/* Markets Navigation - Horizontal Scroll */}
            <div className="markets-nav overflow-x-auto pb-4 mb-8">
                <div className="flex gap-3 min-w-max">
                    {markets.map(market => (
                        <button
                            key={market.id}
                            onClick={() => setSelectedMarket(market.id)}
                            className={`market-tab flex flex-col items-center p-4 rounded-xl transition-all min-w-[100px]
                                ${selectedMarket === market.id 
                                    ? `bg-gradient-to-r ${market.color} text-white shadow-lg scale-105` 
                                    : 'bg-white text-gray-700 hover:shadow-md border'
                                }`}
                        >
                            <span className="text-3xl mb-1">{market.icon}</span>
                            <span className="font-semibold text-sm">{market.name}</span>
                            <span className={`text-xs ${selectedMarket === market.id ? 'text-white/80' : 'text-gray-400'}`}>
                                {marketStats[market.id] || 0} products
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Market Header/Banner */}
            {currentMarket && (
                <div className={`bg-gradient-to-r ${currentMarket.color} rounded-2xl p-6 mb-8 text-white`}>
                    <div className="flex items-center gap-4">
                        <span className="text-5xl">{currentMarket.icon}</span>
                        <div>
                            <h2 className="text-2xl font-bold">{currentMarket.name}</h2>
                            <p className="opacity-90">{currentMarket.description}</p>
                            <div className="mt-2 flex gap-2">
                                <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                                    {marketStats[selectedMarket] || 0} products available
                                </span>
                                <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                                    30+ farmers selling
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Products Grid */}
            {loading ? (
                <div className="text-center py-20">
                    <div className="text-green-600 text-xl">Loading products...</div>
                </div>
            ) : products.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-2xl">
                    <div className="text-6xl mb-4">{currentMarket?.icon}</div>
                    <h3 className="text-xl font-semibold text-gray-700">No products in {currentMarket?.name}</h3>
                    <p className="text-gray-500 mt-2">Check back later for fresh products</p>
                    {user?.role === 'farmer' && (
                        <Link to="/farmer" className="inline-block mt-4 bg-green-600 text-white px-6 py-2 rounded-lg">
                            Add Product
                        </Link>
                    )}
                </div>
            ) : (
                <div className="products-grid">
                    {products.map(product => (
                        <div key={product.id} className="product-card">
                            <div className="product-image-container">
                                <img 
                                    src={getImageUrl(product.image_url) || `https://via.placeholder.com/300?text=${product.name}`} 
                                    alt={product.name}
                                    className="product-image"
                                    onError={(e) => {
                                        e.target.src = `https://via.placeholder.com/300?text=${product.name}`;
                                    }}
                                />
                                {product.quantity < 50 && (
                                    <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                                        Low Stock
                                    </div>
                                )}
                            </div>
                            <div className="product-info">
                                <div className="flex justify-between items-start">
                                    <h3 className="product-name">{product.name}</h3>
                                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">{product.category}</span>
                                </div>
                                <p className="product-price">TSh {parseInt(product.price).toLocaleString()}</p>
                                <p className="text-sm text-gray-500">Available: {product.quantity} kg</p>
                                <p className="text-sm text-gray-600">Farmer: {product.farmer_name}</p>
                                <p className="text-xs text-gray-400">📍 {product.region} Region</p>
                                <div className="mt-3 flex gap-2">
                                    <Link 
                                        to={`/product/${product.id}`}
                                        className="flex-1 text-center bg-green-600 text-white py-1 rounded hover:bg-green-700 text-sm"
                                    >
                                        View Details
                                    </Link>
                                    {user?.role === 'buyer' && (
                                        <button 
                                            onClick={() => {/* Add to cart logic */}}
                                            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm"
                                        >
                                            🛒
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Market Benefits Section */}
            <div className="mt-12 bg-green-50 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-green-800 text-center mb-6">Why Use Specialized Markets?</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                        <div className="text-3xl mb-2">🎯</div>
                        <h4 className="font-bold">Direct Access</h4>
                        <p className="text-sm text-gray-600">Connect directly with farmers growing your preferred crop</p>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl mb-2">💰</div>
                        <h4 className="font-bold">Best Prices</h4>
                        <p className="text-sm text-gray-600">Competitive prices from multiple farmers</p>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl mb-2">🚚</div>
                        <h4 className="font-bold">Quick Delivery</h4>
                        <p className="text-sm text-gray-600">Fast delivery from nearby regions</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Markets;