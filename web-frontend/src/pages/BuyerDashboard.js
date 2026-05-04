import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import API from '../services/api';

const BuyerDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState('all');
    const [cartCount, setCartCount] = useState(0);

    // List of all 31 regions
    const allRegions = [
        'All Regions', 'Arusha', 'Dar es Salaam', 'Dodoma', 'Geita', 'Iringa', 'Kagera',
        'Kaskazini Pemba', 'Kaskazini Unguja', 'Katavi', 'Kigoma', 'Kilimanjaro',
        'Kusini Pemba', 'Kusini Unguja', 'Lindi', 'Manyara', 'Mara', 'Mbeya',
        'Mjini Magharibi', 'Morogoro', 'Mtwara', 'Mwanza', 'Njombe', 'Pwani',
        'Rukwa', 'Ruvuma', 'Shinyanga', 'Simiyu', 'Singida', 'Songwe', 'Tabora', 'Tanga'
    ];

    useEffect(() => {
        loadProducts();
        loadCartCount();
    }, [selectedRegion]);

    const loadProducts = async () => {
        try {
            setLoading(true);
            let url = '/products';
            if (selectedRegion !== 'All Regions') {
                url = `/products/region/${selectedRegion}`;
            }
            const res = await API.get(url);
            setProducts(res.data);
            setError(null);
        } catch (err) {
            console.error('Error loading products:', err);
            setError('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const loadCartCount = () => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            const cart = JSON.parse(savedCart);
            setCartCount(cart.length);
        }
    };

    const getImageUrl = (imageUrl) => {
        if (!imageUrl) return null;
        if (imageUrl.startsWith('http')) return imageUrl;
        if (imageUrl.startsWith('/uploads/')) return `http://localhost:5000${imageUrl}`;
        return imageUrl;
    };

    const addToCart = (product) => {
        const savedCart = localStorage.getItem('cart');
        let cart = savedCart ? JSON.parse(savedCart) : [];
        
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        setCartCount(cart.length);
        alert(`${product.name} added to cart!`);
    };

    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading products...</div>;
    }

    return (
        <div>
            <div className="bg-green-50 p-4 rounded-lg mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-green-800">Welcome, {user?.name}!</h1>
                    <p className="text-gray-600">Your registered region: <span className="font-bold text-green-700">{user?.region || 'Not set'}</span></p>
                    <p className="text-sm text-gray-500">You can browse products from ANY region below</p>
                </div>
                <Link to="/checkout" className="relative">
                    <span className="text-2xl">🛒</span>
                    {cartCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                            {cartCount}
                        </span>
                    )}
                </Link>
            </div>

            {/* Region Filter */}
            <div className="bg-white p-4 rounded shadow mb-6">
                <label className="block text-gray-700 font-bold mb-2">🌍 Browse Products by Region:</label>
                <select 
                    value={selectedRegion} 
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    className="w-full md:w-80 p-2 border rounded bg-white"
                >
                    {allRegions.map(region => (
                        <option key={region} value={region}>
                            {region === 'All Regions' ? '📍 All Regions (View everything)' : `📍 ${region} Region`}
                        </option>
                    ))}
                </select>
            </div>

            {error && (
                <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
                    {error}
                </div>
            )}

            {products.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">No products available in {selectedRegion === 'All Regions' ? 'any region' : selectedRegion + ' region'}.</p>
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
                            </div>
                            <div className="product-info">
                                <h3 className="product-name">{product.name}</h3>
                                <span className="product-category">{product.category}</span>
                                <p className="product-price">TSh {parseInt(product.price).toLocaleString()}</p>
                                <p className="text-sm text-gray-500">Available: {product.quantity} kg</p>
                                <p className="text-sm text-gray-600">Farmer: {product.farmer_name}</p>
                                <p className="text-sm text-gray-500">📍 {product.region} Region</p>
                                <button 
                                    onClick={() => addToCart(product)}
                                    className="mt-4 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
                                >
                                    Add to Cart
                                </button>
                                <Link 
                                    to={`/product/${product.id}`}
                                    className="mt-2 w-full block text-center bg-gray-600 text-white py-2 rounded hover:bg-gray-700"
                                >
                                    View Details
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BuyerDashboard;