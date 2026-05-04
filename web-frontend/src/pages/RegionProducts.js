import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProducts } from '../services/product.service';

// Helper function to get correct image URL
const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    if (imageUrl.startsWith('/uploads/')) return `http://localhost:5000${imageUrl}`;
    return imageUrl;
};

const RegionProducts = () => {
    const { regionName } = useParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        getProducts()
            .then(res => {
                const filtered = res.data.filter(p => {
                    return p.region && p.region.toLowerCase() === regionName.toLowerCase();
                });
                setProducts(filtered);
                setLoading(false);
            })
            .catch(err => {
                console.error('Error:', err);
                setError(err.message);
                setLoading(false);
            });
    }, [regionName]);

    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading products from {regionName}...</div>;
    }

    if (error) {
        return (
            <div className="text-center py-10">
                <div className="text-red-600 text-xl">Error: {error}</div>
                <button onClick={() => window.location.reload()} className="mt-4 bg-green-600 text-white px-4 py-2 rounded">Try Again</button>
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="container mx-auto px-4 py-8">
                <Link to="/products" className="text-green-600 hover:underline mb-4 inline-block">← Back to Regions</Link>
                <h1 className="text-3xl font-bold mb-2 text-green-800">🌿 {regionName} Region</h1>
                <div className="text-center py-10 bg-yellow-50 rounded-lg">
                    <p className="text-yellow-600 text-lg">No products found in {regionName} region.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <Link to="/products" className="text-green-600 hover:underline mb-4 inline-block">← Back to Regions</Link>
            <h1 className="text-3xl font-bold mb-2 text-green-800">🌿 {regionName} Region</h1>
            <p className="text-gray-600 mb-6">Found {products.length} agricultural product(s) in {regionName}</p>

            <div className="products-grid">
                {products.map(product => (
                    <div key={product.id} className="product-card">
                        <div className="product-image-container">
                            <img 
                                src={getImageUrl(product.image_url) || `https://via.placeholder.com/300?text=${product.name}`} 
                                alt={product.name}
                                className="product-image"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = `https://via.placeholder.com/300?text=${product.name}`;
                                }}
                            />
                        </div>
                        <div className="product-info">
                            <h3 className="product-name">{product.name}</h3>
                            <span className="product-category">{product.category}</span>
                            <p className="product-price">TSh {parseInt(product.price).toLocaleString()}</p>
                            <p className="text-sm text-gray-500 mt-1">Available: {product.quantity} kg</p>
                            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                {product.description ? product.description.substring(0, 100) : 'Fresh from the farm'}...
                            </p>
                            <Link to={`/product/${product.id}`} className="btn-primary w-full text-center block mt-4">View Details</Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RegionProducts;