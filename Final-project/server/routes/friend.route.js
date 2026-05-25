const express = require('express');
const { authMiddleware } = require('../middlewares/auth.middleware');
const {
    searchUsers,
    getUserProfile,
    sendFriendRequest,
    getPendingFriendRequests,
    acceptFriendRequest,
    rejectFriendRequest,
    unfriend,
    getFriends
} = require('../controllers/friend.controller');

const router = express.Router();

// Search users
router.get('/search', authMiddleware, searchUsers);

// Get user profile
router.get('/profile/:userId', authMiddleware, getUserProfile);

// Friend request endpoints
router.post('/request/send', authMiddleware, sendFriendRequest);
router.get('/request/pending', authMiddleware, getPendingFriendRequests);
router.put('/request/:requestId/accept', authMiddleware, acceptFriendRequest);
router.put('/request/:requestId/reject', authMiddleware, rejectFriendRequest);

// Unfriend endpoint
router.post('/unfriend', authMiddleware, unfriend);

// Get friends list
router.get('/:userId/friends', authMiddleware, getFriends);

module.exports = router;
