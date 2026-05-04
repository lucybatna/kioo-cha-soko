const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const groupsController = require('../controllers/groups.controller');

const router = express.Router();

// Group routes
router.get('/', authMiddleware, groupsController.getUserGroups);
router.get('/:groupId/messages', authMiddleware, groupsController.getGroupMessages);
router.get('/:groupId/members', authMiddleware, groupsController.getGroupMembers);
router.post('/:groupId/messages', authMiddleware, groupsController.sendGroupMessage);

module.exports = router;