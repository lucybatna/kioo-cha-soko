const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const messagesController = require('../controllers/messages.controller');

const router = express.Router();

router.post('/', authMiddleware, messagesController.sendMessage);
router.get('/conversations', authMiddleware, messagesController.getConversations);
router.get('/:userId', authMiddleware, messagesController.getConversation);
router.post('/mark-read/:userId', authMiddleware, messagesController.markMessagesAsRead);
router.get('/unread-count', authMiddleware, messagesController.getUnreadCount);

// Admin routes
router.get('/admin/all-conversations', authMiddleware, messagesController.getAllConversationsForAdmin);
router.get('/admin/conversation/:userId', authMiddleware, messagesController.getConversationForAdmin);

module.exports = router;