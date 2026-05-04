const db = require('../utils/db');

// Create product
exports.createProduct = async (req, res) => {
    console.log('=== CREATE PRODUCT ===');
    console.log('Request body:', req.body);
    console.log('Uploaded file:', req.file);
    console.log('User:', req.user);
    
    try {
        const { name, category, price, quantity, description } = req.body;
        const farmer_id = req.user.id;
        
        // Get farmer's region
        const [farmer] = await db.query('SELECT region FROM users WHERE id = ?', [farmer_id]);
        const region = farmer[0]?.region || 'Arusha';
        
        // Validate required fields
        if (!name || !name.trim()) {
            return res.status(400).json({ message: 'Product name is required' });
        }
        if (!price || price <= 0) {
            return res.status(400).json({ message: 'Valid price is required' });
        }
        if (!quantity || quantity <= 0) {
            return res.status(400).json({ message: 'Valid quantity is required' });
        }
        
        // Handle image URL - use uploaded file or default
        let image_url = null;
        if (req.file) {
            // Use the uploaded file with full URL path
            image_url = `http://localhost:5000/uploads/${req.file.filename}`;
        }
        
        console.log('Saving product with image URL:', image_url);
        
        const [result] = await db.query(
            'INSERT INTO products (farmer_id, name, category, price, quantity, description, image_url, region) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [farmer_id, name, category || null, price, quantity, description || null, image_url, region]
        );
        
        console.log('Product created with ID:', result.insertId);
        res.status(201).json({ 
            id: result.insertId, 
            message: 'Product created',
            image_url: image_url
        });
        
    } catch (err) {
        console.error('ERROR in createProduct:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get all products
exports.getAllProducts = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT p.*, u.name as farmer_name, u.location 
            FROM products p 
            LEFT JOIN users u ON p.farmer_id = u.id 
            WHERE p.quantity > 0
            ORDER BY p.created_at DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error('Error in getAllProducts:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get products by region
exports.getProductsByRegion = async (req, res) => {
    const { region } = req.params;
    
    try {
        const [rows] = await db.query(`
            SELECT p.*, u.name as farmer_name, u.location, u.phone
            FROM products p 
            LEFT JOIN users u ON p.farmer_id = u.id 
            WHERE p.quantity > 0 AND p.region = ?
            ORDER BY p.created_at DESC
        `, [region]);
        res.json(rows);
    } catch (err) {
        console.error('Error in getProductsByRegion:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get single product
exports.getProductById = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query(`
            SELECT p.*, u.name as farmer_name, u.phone, u.location 
            FROM products p 
            LEFT JOIN users u ON p.farmer_id = u.id 
            WHERE p.id = ?
        `, [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error('Error in getProductById:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get farmer's own products
exports.getMyProducts = async (req, res) => {
    const farmer_id = req.user.id;
    try {
        const [rows] = await db.query('SELECT * FROM products WHERE farmer_id = ?', [farmer_id]);
        res.json(rows);
    } catch (err) {
        console.error('Error in getMyProducts:', err);
        res.status(500).json({ error: err.message });
    }
};

// Update product
exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, category, price, quantity, description, image_url } = req.body;
    const farmer_id = req.user.id;
    try {
        const [result] = await db.query(
            'UPDATE products SET name=?, category=?, price=?, quantity=?, description=?, image_url=? WHERE id=? AND farmer_id=?',
            [name, category, price, quantity, description, image_url, id, farmer_id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found or not yours' });
        }
        res.json({ message: 'Product updated' });
    } catch (err) {
        console.error('Error in updateProduct:', err);
        res.status(500).json({ error: err.message });
    }
};

// Delete product
exports.deleteProduct = async (req, res) => {
    const { id } = req.params;
    const farmer_id = req.user.id;
    try {
        const [result] = await db.query('DELETE FROM products WHERE id=? AND farmer_id=?', [id, farmer_id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found or not yours' });
        }
        res.json({ message: 'Product deleted' });
    } catch (err) {
        console.error('Error in deleteProduct:', err);
        res.status(500).json({ error: err.message });
    }
};