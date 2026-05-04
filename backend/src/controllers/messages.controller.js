const db = require('../utils/db');

// Send a new message
exports.sendMessage = async (req, res, next) => {
    const { receiver_id, message } = req.body;
    const sender_id = req.user.id;
    
    if (!receiver_id || !message) {
        return res.status(400).json({ message: 'Receiver and message are required' });
    }
    
    try {
        const [result] = await db.query(
            'INSERT INTO messages (sender_id, receiver_id, message, is_read, created_at) VALUES (?, ?, ?, FALSE, NOW())',
            [sender_id, receiver_id, message]
        );
        res.status(201).json({ id: result.insertId, message: 'Message sent' });
    } catch (err) {
        console.error('Error in sendMessage:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get conversation between two users
exports.getConversation = async (req, res, next) => {
    const { userId } = req.params;
    const currentUserId = req.user.id;
    
    try {
        const [messages] = await db.query(`
            SELECT m.*, 
                   u1.name as sender_name, u1.role as sender_role,
                   u2.name as receiver_name, u2.role as receiver_role
            FROM messages m
            JOIN users u1 ON m.sender_id = u1.id
            JOIN users u2 ON m.receiver_id = u2.id
            WHERE (m.sender_id = ? AND m.receiver_id = ?) 
               OR (m.sender_id = ? AND m.receiver_id = ?)
            ORDER BY m.created_at ASC
        `, [currentUserId, userId, userId, currentUserId]);
        res.json(messages);
    } catch (err) {
        console.error('Error in getConversation:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get all conversations for current user
exports.getConversations = async (req, res, next) => {
    const userId = req.user.id;
    
    try {
        const [conversations] = await db.query(`
            SELECT 
                u.id, u.name, u.role, u.phone,
                (SELECT message FROM messages 
                 WHERE (sender_id = ? AND receiver_id = u.id) 
                    OR (sender_id = u.id AND receiver_id = ?)
                 ORDER BY created_at DESC LIMIT 1) as last_message,
                (SELECT created_at FROM messages 
                 WHERE (sender_id = ? AND receiver_id = u.id) 
                    OR (sender_id = u.id AND receiver_id = ?)
                 ORDER BY created_at DESC LIMIT 1) as last_message_time,
                (SELECT COUNT(*) FROM messages 
                 WHERE sender_id = u.id AND receiver_id = ? AND is_read = FALSE) as unread_count
            FROM users u
            WHERE u.id IN (
                SELECT DISTINCT sender_id FROM messages WHERE receiver_id = ?
                UNION
                SELECT DISTINCT receiver_id FROM messages WHERE sender_id = ?
            )
            ORDER BY last_message_time DESC
        `, [userId, userId, userId, userId, userId, userId, userId]);
        res.json(conversations);
    } catch (err) {
        console.error('Error in getConversations:', err);
        res.status(500).json({ error: err.message });
    }
};

// Mark messages as read
exports.markMessagesAsRead = async (req, res, next) => {
    const { userId } = req.params;
    const currentUserId = req.user.id;
    
    try {
        await db.query(
            'UPDATE messages SET is_read = TRUE WHERE sender_id = ? AND receiver_id = ? AND is_read = FALSE',
            [userId, currentUserId]
        );
        res.json({ message: 'Messages marked as read' });
    } catch (err) {
        console.error('Error in markMessagesAsRead:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get unread count
exports.getUnreadCount = async (req, res, next) => {
    const currentUserId = req.user.id;
    
    try {
        const [result] = await db.query(
            'SELECT sender_id, COUNT(*) as count FROM messages WHERE receiver_id = ? AND is_read = FALSE GROUP BY sender_id',
            [currentUserId]
        );
        const unreadMap = {};
        result.forEach(r => { unreadMap[r.sender_id] = r.count; });
        res.json(unreadMap);
    } catch (err) {
        console.error('Error in getUnreadCount:', err);
        res.status(500).json({ error: err.message });
    }
};

// Admin functions
exports.getAllConversationsForAdmin = async (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    
    try {
        const [conversations] = await db.query(`
            SELECT 
                u.id as userId, u.name, u.role, u.phone,
                (SELECT message FROM messages 
                 WHERE sender_id = u.id OR receiver_id = u.id
                 ORDER BY created_at DESC LIMIT 1) as last_message,
                (SELECT created_at FROM messages 
                 WHERE sender_id = u.id OR receiver_id = u.id
                 ORDER BY created_at DESC LIMIT 1) as last_message_time
            FROM users u
            WHERE u.role IN ('farmer', 'buyer')
            ORDER BY last_message_time DESC
        `);
        res.json(conversations);
    } catch (err) {
        console.error('Error in getAllConversationsForAdmin:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.getConversationForAdmin = async (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    
    const { userId } = req.params;
    
    try {
        const [messages] = await db.query(`
            SELECT m.*, 
                   u1.name as sender_name, u1.role as sender_role,
                   u2.name as receiver_name, u2.role as receiver_role
            FROM messages m
            JOIN users u1 ON m.sender_id = u1.id
            JOIN users u2 ON m.receiver_id = u2.id
            WHERE m.sender_id = ? OR m.receiver_id = ?
            ORDER BY m.created_at ASC
        `, [userId, userId]);
        res.json(messages);
    } catch (err) {
        console.error('Error in getConversationForAdmin:', err);
        res.status(500).json({ error: err.message });
    }
};