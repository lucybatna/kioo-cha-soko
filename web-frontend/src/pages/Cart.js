import React, { useState, useEffect } from 'react';
import { createOrder } from '../services/order.service';

const Cart = () => {
    const [cart, setCart] = useState([]);

    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem('cart') || '[]');
        setCart(stored);
    }, []);

    const removeItem = (productId) => {
        const newCart = cart.filter(item => item.id !== productId);
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
    };

    const checkout = async () => {
        for (let item of cart) {
            await createOrder({ product_id: item.id, quantity: item.qty });
        }
        localStorage.removeItem('cart');
        setCart([]);
        alert('Orders placed!');
    };

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Cart</h1>
            {cart.length === 0 && <p>Cart is empty</p>}
            {cart.map(item => (
                <div key={item.id} className="border p-2 mb-2 flex justify-between">
                    <span>{item.name} - TSh {item.price} x {item.qty}</span>
                    <button onClick={() => removeItem(item.id)} className="text-red-600">Remove</button>
                </div>
            ))}
            {cart.length > 0 && <button onClick={checkout} className="bg-green-600 text-white px-4 py-2 rounded">Checkout</button>}
        </div>
    );
};

export default Cart;