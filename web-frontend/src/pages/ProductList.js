import React, { useState, useEffect } from 'react';
import { getProducts } from '../services/product.service';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        getProducts()
            .then(res => {
                setProducts(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error('API Error:', err);
                setError(err.message);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="text-center py-10">Loading products...</div>;
    if (error) return <div className="text-center py-10 text-red-600">Error: {error}</div>;

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Available Products</h1>
            {products.length === 0 ? (
                <p>No products available.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {products.map(product => (
                        <div key={product.id} className="border rounded-lg p-4 shadow hover:shadow-lg">
                            <img 
                                src={product.image_url || 'https://via.placeholder.com/200'} 
                                alt={product.name} 
                                className="w-full h-40 object-cover rounded"
                            />
                            <h3 className="text-lg font-bold mt-2">{product.name}</h3>
                            <p className="text-green-600 font-semibold">TSh {product.price}</p>
                            <p className="text-sm text-gray-600">{product.farmer_name} - {product.location}</p>
                            <a 
                                href={`/product/${product.id}`}
                                className="mt-2 inline-block bg-green-600 text-white px-4 py-1 rounded text-center"
                            >
                                View Details
                            </a>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProductList;