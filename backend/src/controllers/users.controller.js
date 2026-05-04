const db = require('../utils/db');

exports.getProfile = async (req, res, next) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role, phone, location, district, ward, region FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });
        res.json(users[0]);
    } catch (err) {
        next(err);
    }
};

exports.getAllFarmers = async (req, res, next) => {
    try {
        const [farmers] = await db.query('SELECT id, name, location, phone, region FROM users WHERE role = "farmer"');
        res.json(farmers);
    } catch (err) {
        next(err);
    }
};

exports.getAllUsers = async (req, res, next) => {
    try {
        const currentUserId = req.user.id;
        const [users] = await db.query(
            'SELECT id, name, email, role, phone, location, region FROM users WHERE id != ? ORDER BY name',
            [currentUserId]
        );
        res.json(users);
    } catch (err) {
        next(err);
    }
};

// Add this new function for /api/users endpoint
exports.getAllUsersList = async (req, res, next) => {
    try {
        const [users] = await db.query(
            'SELECT id, name, email, role, phone, location, region FROM users ORDER BY name'
        );
        res.json(users);
    } catch (err) {
        next(err);
    }
};