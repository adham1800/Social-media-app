const express = require('express');
const { authMiddleware } = require('../middlewares/auth.middleware');
const upload = require('../utils/upload.service');
const {
    createPost,
    getAllPosts,
    getUserPosts,
    getUserPostsById,
    getPostById,
    searchPosts,
    toggleLike,
    deletePost,
    addComment,
    deleteComment,
    getPostNotifications,
    clearPostNotification
} = require('../controllers/post.controller');

const router = express.Router();

router.post('/create', authMiddleware, upload.single('image'), createPost);
router.get('/all', authMiddleware, getAllPosts);
router.get('/search', authMiddleware, searchPosts);
router.get('/notifications/posts', authMiddleware, getPostNotifications);
router.delete('/notifications/:notificationId', authMiddleware, clearPostNotification);
router.get('/user', authMiddleware, getUserPosts);
router.get('/user/:userId', authMiddleware, getUserPostsById);
router.get('/:postId', authMiddleware, getPostById);
router.post('/:postId/like', authMiddleware, toggleLike);
router.delete('/:postId', authMiddleware, deletePost);
router.post('/:postId/comment', authMiddleware, addComment);
router.delete('/:postId/comment/:commentId', authMiddleware, deleteComment);

module.exports = router;
