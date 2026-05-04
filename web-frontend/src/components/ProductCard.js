import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
    return (
        <div className="border rounded-lg p-4 shadow hover:shadow-lg">
            <img src={product.image_url || 'https://via.placeholder.com/200'} alt={product.name} className="w-full h-40 object-cover rounded" />
            <h3 className="text-lg font-bold mt-2">{product.name}</h3>
            <p className="text-green-600 font-semibold">TSh {product.price}</p>
            <p className="text-sm text-gray-600">{product.farmer_name} - {product.location}</p>
            <Link to={`/product/${product.id}`} className="mt-2 inline-block bg-green-600 text-white px-4 py-1 rounded">View</Link>
        </div>
    );
};

export default ProductCard;