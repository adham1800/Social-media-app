const { Post } = require('../models/Post');
const { User } = require('../models/User');

// Create a new post
exports.createPost = async (req, res) => {
    try {
        const { text } = req.body;
        const userId = req.user?._id;

        if (!text || text.trim() === '') {
            return res.status(400).json({ message: 'Post text cannot be empty' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

        const post = new Post({
            text,
            image: imageUrl,
            author: userId,
            authorName: user.name,
            likes: [],
            comments: []
        });

        await post.save();

        // Notify all friends about the new post
        if (user.friends && user.friends.length > 0) {
            const notification = {
                post: post._id,
                fromName: user.name,
                fromId: userId,
                createdAt: new Date()
            };

            await User.updateMany(
                { _id: { $in: user.friends } },
                { $push: { postNotifications: notification } }
            );
        }

        res.status(201).json({ data: { post }, message: 'Post created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating post', error: error.message });
    }
};

// Get all posts (only from user's own posts and friends' posts)
exports.getAllPosts = async (req, res) => {
    try {
        const userId = req.user?._id;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Get current user with their friends list
        const currentUser = await User.findById(userId);
        if (!currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get posts from current user or from any of their friends
        const posts = await Post.find({
            author: { $in: [userId, ...currentUser.friends] }
        })
            .populate('author', 'name email')
            .populate('likes', 'name')
            .populate('comments.user', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json({ data: { posts }, message: 'Posts retrieved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error retrieving posts', error: error.message });
    }
};

// Get a single post by ID (with permission check)
exports.getPostById = async (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user?._id;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const post = await Post.findById(postId)
            .populate('author', 'name email')
            .populate('likes', 'name')
            .populate('comments.user', 'name');

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check if user has permission to view this post
        const currentUser = await User.findById(userId);
        const isAuthor = post.author._id.toString() === userId.toString();
        const isFriend = currentUser.friends.some(friendId => friendId.toString() === post.author._id.toString());

        if (!isAuthor && !isFriend) {
            return res.status(403).json({ message: 'You do not have permission to view this post' });
        }

        res.status(200).json({ data: { post }, message: 'Post retrieved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error retrieving post', error: error.message });
    }
};

// Search posts by keyword (respecting privacy)
exports.searchPosts = async (req, res) => {
    try {
        const { query } = req.query;
        const userId = req.user?._id;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        if (!query || query.trim() === '') {
            return res.status(400).json({ message: 'Search query cannot be empty' });
        }

        // Get current user with their friends list
        const currentUser = await User.findById(userId);
        if (!currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Search posts from user's own posts and friends' posts only
        const posts = await Post.find({
            text: { $regex: query, $options: 'i' },
            author: { $in: [userId, ...currentUser.friends] }
        })
            .populate('author', 'name email')
            .populate('likes', 'name')
            .populate('comments.user', 'name')
            .sort({ createdAt: -1 })
            .limit(20);

        res.status(200).json({ data: posts, message: 'Posts search completed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error searching posts', error: error.message });
    }
};

// Get posts by user (by userId parameter - with permission check)
exports.getUserPostsById = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUserId = req.user?._id;

        if (!currentUserId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Check if user has permission to view these posts
        const isOwnProfile = userId === currentUserId.toString();
        
        if (!isOwnProfile) {
            const currentUser = await User.findById(currentUserId);
            const isFriend = currentUser.friends.some(friendId => friendId.toString() === userId);

            if (!isFriend) {
                return res.status(403).json({ message: 'You are not friends with this user and cannot view their posts' });
            }
        }

        const posts = await Post.find({ author: userId })
            .populate('author', 'name email')
            .populate('likes', 'name')
            .populate('comments.user', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json({ data: { posts }, message: 'User posts retrieved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error retrieving posts', error: error.message });
    }
};

// Get posts by user
exports.getUserPosts = async (req, res) => {
    try {
        const userId = req.user?._id;
        const posts = await Post.find({ author: userId })
            .populate('author', 'name email')
            .populate('likes', 'name')
            .populate('comments.user', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json({ data: { posts }, message: 'User posts retrieved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error retrieving posts', error: error.message });
    }
};

// Toggle like on a post (with permission check)
exports.toggleLike = async (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user?._id;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check if user has permission to like this post
        const currentUser = await User.findById(userId);
        const isAuthor = post.author.toString() === userId.toString();
        const isFriend = currentUser.friends.some(friendId => friendId.toString() === post.author.toString());

        if (!isAuthor && !isFriend) {
            return res.status(403).json({ message: 'You do not have permission to interact with this post' });
        }

        const likeIndex = post.likes.indexOf(userId);
        
        if (likeIndex > -1) {
            // Unlike - remove notification
            post.likes.splice(likeIndex, 1);
            // Remove the notification for this user's like
            await User.findByIdAndUpdate(
                post.author,
                { $pull: { likeNotifications: { fromId: userId, post: postId } } }
            );
        } else {
            // Like - create notification only if not the author
            post.likes.push(userId);
            if (!isAuthor) {
                await User.findByIdAndUpdate(
                    post.author,
                    {
                        $push: {
                            likeNotifications: {
                                post: postId,
                                fromName: currentUser.name,
                                fromId: userId,
                                isRead: false
                            }
                        }
                    }
                );
            }
        }

        await post.save();
        res.status(200).json({ data: { post }, message: 'Like toggled successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error toggling like', error: error.message });
    }
};

// Delete a post
exports.deletePost = async (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user?._id;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (post.author.toString() !== userId?.toString()) {
            return res.status(403).json({ message: 'You are not authorized to delete this post' });
        }

        await Post.findByIdAndDelete(postId);
        res.status(200).json({ message: 'Post deleted successfully' });
    } catch (error) {
        console.error("Delete post error:", error);
        res.status(500).json({ message: 'Error deleting post', error: error.message });
    }
};

// Add comment to a post (with permission check)
exports.addComment = async (req, res) => {
    try {
        const { postId } = req.params;
        const { text } = req.body;
        const userId = req.user?._id;
        const userName = req.user?.name;

        if (!text || text.trim() === '') {
            return res.status(400).json({ message: 'Comment text cannot be empty' });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check if user has permission to comment on this post
        const currentUser = await User.findById(userId);
        const isAuthor = post.author.toString() === userId.toString();
        const isFriend = currentUser.friends.some(friendId => friendId.toString() === post.author.toString());

        if (!isAuthor && !isFriend) {
            return res.status(403).json({ message: 'You do not have permission to interact with this post' });
        }

        const comment = {
            user: userId,
            userName: userName,
            text: text,
            createdAt: new Date()
        };

        post.comments.push(comment);
        await post.save();

        // Create notification for post author if not the commenter
        if (!isAuthor) {
            await User.findByIdAndUpdate(
                post.author,
                {
                    $push: {
                        commentNotifications: {
                            post: postId,
                            fromName: userName,
                            fromId: userId,
                            commentText: text,
                            isRead: false
                        }
                    }
                }
            );
        }

        const populatedPost = await Post.findById(postId)
            .populate('author', 'name email')
            .populate('likes', 'name')
            .populate('comments.user', 'name');

        res.status(201).json({ data: { post: populatedPost }, message: 'Comment added successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error adding comment', error: error.message });
    }
};

// Delete comment from a post
exports.deleteComment = async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const userId = req.user?._id;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const commentIndex = post.comments.findIndex(c => c._id.toString() === commentId);
        if (commentIndex === -1) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        const comment = post.comments[commentIndex];
        if (comment.user.toString() !== userId.toString()) {
            return res.status(403).json({ message: 'You are not authorized to delete this comment' });
        }

        post.comments.splice(commentIndex, 1);
        await post.save();

        res.status(200).json({ message: 'Comment deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error deleting comment', error: error.message });
    }
};

// Get post notifications for current user
exports.getPostNotifications = async (req, res) => {
    try {
        const userId = req.user?._id;

        const user = await User.findById(userId)
            .populate({
                path: 'postNotifications.post',
                select: 'text _id createdAt'
            })
            .populate('postNotifications.fromId', 'name');

        const notifications = user?.postNotifications || [];

        res.status(200).json({ data: notifications, message: 'Post notifications retrieved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error retrieving notifications', error: error.message });
    }
};

// Clear a post notification
exports.clearPostNotification = async (req, res) => {
    try {
        const userId = req.user?._id;
        const { notificationId } = req.params;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.postNotifications = user.postNotifications.filter(
            notif => notif._id.toString() !== notificationId
        );
        await user.save();

        res.status(200).json({ message: 'Notification cleared successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error clearing notification', error: error.message });
    }
};
