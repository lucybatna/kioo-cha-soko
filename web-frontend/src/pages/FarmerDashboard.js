import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyProducts, createProduct, deleteProduct } from '../services/product.service';
import { useAuth } from '../hooks/useAuth';

const FarmerDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [newProduct, setNewProduct] = useState({
        name: '',
        price: '',
        quantity: '',
        category: '',
        description: '',
        image: null
    });

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            setLoading(true);
            const res = await getMyProducts();
            setProducts(res.data);
            setError(null);
        } catch (err) {
            console.error('Error loading products:', err);
            setError(err.response?.data?.message || 'Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewProduct(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file && file.size > 2 * 1024 * 1024) {
            alert('Image must be less than 2MB');
            return;
        }
        setNewProduct(prev => ({ ...prev, image: file }));
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        
        // VALIDATION: Check all required fields
        if (!newProduct.name || !newProduct.name.trim()) {
            alert('❌ Product name is required! Please enter the crop name.');
            return;
        }
        
        if (!newProduct.price || newProduct.price <= 0) {
            alert('❌ Price is required! Please enter a valid price.');
            return;
        }
        
        if (!newProduct.quantity || newProduct.quantity <= 0) {
            alert('❌ Quantity is required! Please enter the available quantity in kg.');
            return;
        }
        
        if (!newProduct.category || !newProduct.category.trim()) {
            alert('❌ Category is required! Please select a category (e.g., Grains, Vegetables, Fruits).');
            return;
        }
        
        if (!newProduct.description || !newProduct.description.trim()) {
            alert('❌ Description is required! Please describe your product.');
            return;
        }
        
        if (!newProduct.image) {
            alert('❌ Product image is required! Please upload a picture of your product.');
            return;
        }
        
        setSubmitting(true);
        
        try {
            const formData = new FormData();
            formData.append('name', newProduct.name);
            formData.append('price', newProduct.price);
            formData.append('quantity', newProduct.quantity);
            formData.append('category', newProduct.category);
            formData.append('description', newProduct.description);
            formData.append('image', newProduct.image);
            
            await createProduct(formData);
            
            // Reset form
            setNewProduct({
                name: '',
                price: '',
                quantity: '',
                category: '',
                description: '',
                image: null
            });
            
            const fileInput = document.getElementById('product-image');
            if (fileInput) fileInput.value = '';
            
            await loadProducts();
            
            // Redirect to the region page
            const region = user?.region || 'Arusha';
            navigate(`/region/${region}`);
            
        } catch (err) {
            console.error('Error adding product:', err);
            alert('Failed to add product: ' + (err.response?.data?.message || err.message));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await deleteProduct(id);
                await loadProducts();
                alert('Product deleted successfully!');
            } catch (err) {
                console.error('Error deleting product:', err);
                alert('Failed to delete product');
            }
        }
    };

    if (loading) {
        return <div className="text-center py-10 text-green-600 text-xl">Loading your products...</div>;
    }

    return (
        <div className="farmer-dashboard">
            <div className="bg-green-50 p-4 rounded-lg mb-6">
                <h1 className="text-2xl font-bold text-green-800">Welcome, {user?.name}!</h1>
                <p className="text-gray-600">Your region: <span className="font-bold text-green-700">{user?.region || 'Not set'}</span></p>
                <p className="text-sm text-gray-500">Products you add will appear to buyers in your region</p>
            </div>

            {/* Add Product Form */}
            <div className="bg-white p-4 rounded shadow mb-6">
                <h2 className="text-xl mb-2 text-green-700">Add New Product</h2>
                <p className="text-sm text-gray-500 mb-3">All fields are required *</p>
                
                {error && (
                    <div className="bg-red-100 text-red-700 p-2 rounded mb-3">
                        {error}
                    </div>
                )}
                
                <form onSubmit={handleAdd} className="space-y-3">
                    <div>
                        <label className="block text-gray-700 mb-1">Product Name *</label>
                        <input
                            type="text"
                            name="name"
                            value={newProduct.name}
                            onChange={handleInputChange}
                            placeholder="e.g., Fresh Tomatoes, Maize, Coffee"
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block text-gray-700 mb-1">Price (TSh per kg) *</label>
                        <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            name="price"
                            value={newProduct.price}
                            onChange={handleInputChange}
                            placeholder="e.g., 1500"
                            className="w-full p-2 border rounded"
                            required
                        />
                        <p className="text-xs text-gray-400 mt-1">Enter price in Tanzanian Shillings (positive number only)</p>
                    </div>
                    
                    <div>
                        <label className="block text-gray-700 mb-1">Quantity (kg) *</label>
                        <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            name="quantity"
                            value={newProduct.quantity}
                            onChange={handleInputChange}
                            placeholder="e.g., 100"
                            className="w-full p-2 border rounded"
                            required
                        />
                        <p className="text-xs text-gray-400 mt-1">Enter available quantity in kilograms (positive number only)</p>
                    </div>
                    
                    <div>
                        <label className="block text-gray-700 mb-1">Category *</label>
                        <input
                            type="text"
                            name="category"
                            value={newProduct.category}
                            onChange={handleInputChange}
                            placeholder="e.g., Vegetables, Grains, Fruits, Legumes"
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block text-gray-700 mb-1">Description *</label>
                        <textarea
                            name="description"
                            value={newProduct.description}
                            onChange={handleInputChange}
                            placeholder="Describe your product (quality, freshness, organic, etc.)"
                            className="w-full p-2 border rounded"
                            rows="3"
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block text-gray-700 mb-1">Product Image *</label>
                        <input
                            id="product-image"
                            type="file"
                            onChange={handleImageChange}
                            accept="image/*"
                            className="w-full p-2 border rounded"
                            required
                        />
                        <p className="text-xs text-gray-400 mt-1">Upload a clear picture of your product (JPG, PNG)</p>
                    </div>
                    
                    <button
                        type="submit"
                        disabled={submitting}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 w-full"
                    >
                        {submitting ? 'Adding Product...' : 'Add Product'}
                    </button>
                </form>
            </div>
            
            {/* My Products List */}
            <h2 className="text-xl mb-2 text-green-700">My Products</h2>
            {products.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded">
                    <p className="text-gray-500">No products yet. Add your first product above!</p>
                    <p className="text-sm text-gray-400">All fields are required including product image</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.map(product => (
                        <div key={product.id} className="border p-4 rounded shadow bg-white">
                            {product.image_url && (
                                <img 
                                    src={product.image_url.startsWith('http') ? product.image_url : `http://localhost:5000${product.image_url}`} 
                                    alt={product.name}
                                    className="w-full h-40 object-cover rounded mb-2"
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                            )}
                            <h3 className="font-bold text-green-700">{product.name}</h3>
                            <p className="text-gray-600">TSh {parseInt(product.price).toLocaleString()}</p>
                            <p className="text-gray-500 text-sm">Stock: {product.quantity} kg</p>
                            <p className="text-gray-500 text-sm">Region: {product.region || user?.region}</p>
                            <button 
                                onClick={() => handleDelete(product.id)}
                                className="mt-2 bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                            >
                                Delete
                            </button> 
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FarmerDashboard;