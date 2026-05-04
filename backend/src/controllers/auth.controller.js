const db = require('../utils/db');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../utils/jwt');

// Register new user
exports.register = async (req, res, next) => {
    const { name, email, password, role, phone, location, region } = req.body;
    
    try {
        // Check if user exists
        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user - IMPORTANT: Make sure column names match your database
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role, phone, location, region) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, role || 'farmer', phone, location, region || null]
        );

        const token = generateToken({ id: result.insertId, role: role || 'farmer' });

        res.status(201).json({
            token,
            user: {
                id: result.insertId,
                name,
                email,
                role: role || 'farmer',
                region: region || null
            }
        });
    } catch (err) {
        console.error('Registration error:', err);
        next(err);
    }
};

// Login user
exports.login = async (req, res, next) => {
    const { email, password } = req.body;
    
    try {
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        
        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const token = generateToken({ id: user.id, role: user.role });

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                region: user.region
            }
        });
    } catch (err) {
        next(err);
    }
};

// Get user profile
exports.getProfile = async (req, res, next) => {
    try {
        const [users] = await db.query(
            'SELECT id, name, email, role, phone, location, region FROM users WHERE id = ?',
            [req.user.id]
        );
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(users[0]);
    } catch (err) {
        next(err);
    }
};