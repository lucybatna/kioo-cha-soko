const db = require('../utils/db');

// Get all groups for the current user
exports.getUserGroups = async (req, res, next) => {
    const userId = req.user.id;
    
    try {
        const [groups] = await db.query(`
            SELECT g.*, 
                   (SELECT COUNT(*) FROM group_messages WHERE group_id = g.id AND sent_at > COALESCE(
                       (SELECT last_read FROM group_read_status WHERE user_id = ? AND group_id = g.id), '1970-01-01'
                   )) as unread_count
            FROM chat_groups g
            JOIN group_members gm ON g.id = gm.group_id
            WHERE gm.user_id = ?
            ORDER BY g.name
        `, [userId, userId]);
        res.json(groups);
    } catch (err) {
        next(err);
    }
};

// Get messages for a group
exports.getGroupMessages = async (req, res, next) => {
    const { groupId } = req.params;
    
    try {
        const [messages] = await db.query(`
            SELECT gm.*, u.name as sender_name, u.role as sender_role
            FROM group_messages gm
            JOIN users u ON gm.sender_id = u.id
            WHERE gm.group_id = ?
            ORDER BY gm.sent_at ASC
            LIMIT 100
        `, [groupId]);
        res.json(messages);
    } catch (err) {
        next(err);
    }
};

// Get group members
exports.getGroupMembers = async (req, res, next) => {
    const { groupId } = req.params;
    
    try {
        const [members] = await db.query(`
            SELECT u.id, u.name, u.role, u.location
            FROM group_members gm
            JOIN users u ON gm.user_id = u.id
            WHERE gm.group_id = ?
            ORDER BY u.name
        `, [groupId]);
        res.json(members);
    } catch (err) {
        next(err);
    }
};

// Send message to group
exports.sendGroupMessage = async (req, res, next) => {
    const { groupId } = req.params;
    const { message } = req.body;
    const senderId = req.user.id;
    
    if (!message || !message.trim()) {
        return res.status(400).json({ message: 'Message is required' });
    }
    
    try {
        // Check if user is member of the group
        const [isMember] = await db.query(
            'SELECT * FROM group_members WHERE group_id = ? AND user_id = ?',
            [groupId, senderId]
        );
        
        if (isMember.length === 0) {
            return res.status(403).json({ message: 'You are not a member of this group' });
        }
        
        const [result] = await db.query(
            'INSERT INTO group_messages (group_id, sender_id, message) VALUES (?, ?, ?)',
            [groupId, senderId, message]
        );
        
        res.status(201).json({ id: result.insertId, message: 'Message sent' });
    } catch (err) {
        next(err);
    }
};