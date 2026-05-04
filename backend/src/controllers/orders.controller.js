const db = require('../utils/db');

const createOrder = async (req, res) => {
    const { product_id, quantity } = req.body;
    const buyer_id = req.user.id;
    try {
        const [products] = await db.query('SELECT * FROM products WHERE id = ?', [product_id]);
        if (products.length === 0) return res.status(404).json({ message: 'Product not found' });
        const product = products[0];
        if (product.quantity < quantity) return res.status(400).json({ message: 'Insufficient stock' });
        const total_price = product.price * quantity;
        const [result] = await db.query(
            'INSERT INTO orders (buyer_id, product_id, quantity, total_price) VALUES (?, ?, ?, ?)',
            [buyer_id, product_id, quantity, total_price]
        );
        await db.query('UPDATE products SET quantity = quantity - ? WHERE id = ?', [quantity, product_id]);
        res.status(201).json({ id: result.insertId, message: 'Order placed successfully' });
    } catch (err) {
        console.error('Error creating order:', err);
        res.status(500).json({ error: err.message });
    }
};

const getMyOrders = async (req, res) => {
    const user_id = req.user.id;
    const role = req.user.role;
    try {
        let query = '';
        if (role === 'farmer') {
            query = `
                SELECT o.*, p.name as product_name, u.name as buyer_name 
                FROM orders o 
                JOIN products p ON o.product_id = p.id 
                JOIN users u ON o.buyer_id = u.id 
                WHERE p.farmer_id = ?
            `;
        } else {
            query = `
                SELECT o.*, p.name as product_name, u.name as farmer_name 
                FROM orders o 
                JOIN products p ON o.product_id = p.id 
                JOIN users u ON p.farmer_id = u.id 
                WHERE o.buyer_id = ?
            `;
        }
        const [orders] = await db.query(query, [user_id]);
        res.json(orders);
    } catch (err) {
        console.error('Error fetching orders:', err);
        res.status(500).json({ error: err.message });
    }
};

const updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const user_id = req.user.id;
    const role = req.user.role;
    try {
        let query = '';
        if (role === 'farmer') {
            query = `
                UPDATE orders o 
                JOIN products p ON o.product_id = p.id 
                SET o.status = ? 
                WHERE o.id = ? AND p.farmer_id = ?
            `;
        } else if (role === 'admin') {
            query = 'UPDATE orders SET status = ? WHERE id = ?';
        } else {
            return res.status(403).json({ message: 'Not authorized' });
        }
        const params = role === 'admin' ? [status, id] : [status, id, user_id];
        const [result] = await db.query(query, params);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Order not found or not authorized' });
        res.json({ message: 'Order status updated' });
    } catch (err) {
        console.error('Error updating order:', err);
        res.status(500).json({ error: err.message });
    }
};

module.exports = { createOrder, getMyOrders, updateOrderStatus };