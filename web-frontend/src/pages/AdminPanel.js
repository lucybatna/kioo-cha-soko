import React, { useState, useEffect } from 'react';
import API from '../services/api';

const AdminPanel = () => {
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        API.get('/users').then(res => setUsers(res.data));
        API.get('/products').then(res => setProducts(res.data));
        API.get('/orders/my').then(res => setOrders(res.data)); // admin sees all orders if backend allows
    }, []);

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Admin Panel</h1>
            <section className="mb-8">
                <h2 className="text-xl mb-2">Users</h2>
                <table className="w-full border">
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
                    <tbody>{users.map(u => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td></tr>)}</tbody>
                </table>
            </section>
            <section className="mb-8">
                <h2 className="text-xl mb-2">Products</h2>
                <table className="w-full border">
                    <thead><tr><th>Name</th><th>Price</th><th>Farmer</th></tr></thead>
                    <tbody>{products.map(p => <tr key={p.id}><td>{p.name}</td><td>{p.price}</td><td>{p.farmer_name}</td></tr>)}</tbody>
                </table>
            </section>
        </div>
    );
};

export default AdminPanel;