import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct } from '../services/product.service';
import { useAuth } from '../hooks/useAuth';

const ProductDetail = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        if (id) {
            loadProduct();
        }
    }, [id]);

    const loadProduct = async () => {
        try {
            setLoading(true);
            const res = await getProduct(id);
            setProduct(res.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching product:', err);
            setLoading(false);
        }
    };

    const getImageUrl = (imageUrl) => {
        if (!imageUrl) return null;
        if (imageUrl.startsWith('http')) return imageUrl;
        if (imageUrl.startsWith('/uploads/')) return `http://localhost:5000${imageUrl}`;
        return imageUrl;
    };

    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading product details...</div>;
    }

    if (!product) {
        return <div className="text-center py-10 text-red-600 text-xl">Product not found</div>;
    }

    return (
        <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow">
            <Link to="/buyer" className="text-green-600 hover:underline mb-4 inline-block">
                ← Back to Marketplace
            </Link>
            
            <div className="product-detail-image-container">
                <img 
                    src={getImageUrl(product.image_url) || `https://via.placeholder.com/400?text=${product.name}`} 
                    alt={product.name}
                    className="product-detail-image"
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://via.placeholder.com/400?text=${product.name}`;
                    }}
                />
            </div>
            
            <h1 className="text-2xl font-bold mt-4">{product.name}</h1>
            <p className="text-green-600 text-xl font-semibold">TSh {parseInt(product.price).toLocaleString()}</p>
            <p className="text-gray-600 mt-2">Quantity available: {product.quantity} kg</p>
            <p className="text-gray-600">Farmer: {product.farmer_name} ({product.location || product.region})</p>
            <p className="text-gray-700 mt-4">{product.description}</p>
            
            {user?.role === 'buyer' && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <p className="text-blue-700 text-center">
                        💡 To order this product, go to the <Link to="/buyer" className="font-bold underline">Marketplace</Link> and click "Buy Now"
                    </p>
                </div>
            )}
            
            {user?.role === 'farmer' && (
                <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                    <p className="text-yellow-700 text-center">
                        📦 This is your product. Buyers can purchase it from the Marketplace.
                    </p>
                </div>
            )}
            
            {!user && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-600 text-center">
                        <Link to="/login" className="text-green-600 font-bold">Login</Link> to place orders
                    </p>
                </div>
            )}
        </div>
    );
};

export default ProductDetail;