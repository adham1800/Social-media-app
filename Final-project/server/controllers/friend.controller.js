const { User } = require("../models/User");
const { FriendRequest } = require("../models/FriendRequest");

// Search users by name
exports.searchUsers = async (req, res) => {
    try {
        const { query } = req.query;
        const currentUserId = req.user.id;

        if (!query || query.trim() === '') {
            return res.status(400).json({ message: "Search query is required", data: null });
        }

        const users = await User.find({
            $and: [
                { name: { $regex: query, $options: 'i' } },
                { _id: { $ne: currentUserId } }
            ]
        }).select('_id name email');

        return res.status(200).json({ 
            message: "Users found", 
            data: users 
        });
    } catch (error) {
        console.error("Search error:", error);
        return res.status(500).json({ message: "Internal server error", data: null });
    }
};

// Get user by ID (for profile view)
exports.getUserProfile = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUserId = req.user.id;

        const user = await User.findById(userId)
            .select('_id name email friends')
            .populate('friends', '_id name email');

        if (!user) {
            return res.status(404).json({ message: "User not found", data: null });
        }

        // Check if current user has already sent a friend request
        const existingRequest = await FriendRequest.findOne({
            from: currentUserId,
            to: userId,
            status: 'pending'
        });

        // Check if already friends
        const isFriend = user.friends.some(friend => friend._id.toString() === currentUserId);

        return res.status(200).json({ 
            message: "User profile fetched", 
            data: {
                ...user.toObject(),
                isFriend,
                friendRequestSent: !!existingRequest
            }
        });
    } catch (error) {
        console.error("Get profile error:", error);
        return res.status(500).json({ message: "Internal server error", data: null });
    }
};

// Send friend request
exports.sendFriendRequest = async (req, res) => {
    try {
        const { toUserId } = req.body;
        const fromUserId = req.user.id;
        const fromUserName = req.user.name;

        // Validate input
        if (!toUserId) {
            return res.status(400).json({ message: "User ID is required", data: null });
        }

        if (fromUserId === toUserId) {
            return res.status(400).json({ message: "Cannot send friend request to yourself", data: null });
        }

        // Check if already friends
        const toUser = await User.findById(toUserId);
        if (!toUser) {
            return res.status(404).json({ message: "User not found", data: null });
        }

        if (toUser.friends.includes(fromUserId)) {
            return res.status(400).json({ message: "Already friends", data: null });
        }

        // Check if request already exists
        const existingRequest = await FriendRequest.findOne({
            from: fromUserId,
            to: toUserId,
            status: 'pending'
        });

        if (existingRequest) {
            return res.status(400).json({ message: "Friend request already sent", data: null });
        }

        // Create friend request
        const friendRequest = await FriendRequest.create({
            from: fromUserId,
            fromName: fromUserName,
            to: toUserId,
            status: 'pending'
        });

        // Add to friend requests array in User model
        await User.findByIdAndUpdate(
            toUserId,
            { $push: { friendRequests: { from: fromUserId, fromName: fromUserName } } }
        );

        return res.status(201).json({ 
            message: "Friend request sent", 
            data: friendRequest 
        });
    } catch (error) {
        console.error("Send friend request error:", error);
        return res.status(500).json({ message: "Internal server error", data: null });
    }
};

// Get pending friend requests
exports.getPendingFriendRequests = async (req, res) => {
    try {
        const userId = req.user.id;

        const pendingRequests = await FriendRequest.find({
            to: userId,
            status: 'pending'
        }).populate('from', '_id name email');

        return res.status(200).json({ 
            message: "Pending friend requests fetched", 
            data: pendingRequests 
        });
    } catch (error) {
        console.error("Get pending requests error:", error);
        return res.status(500).json({ message: "Internal server error", data: null });
    }
};

// Accept friend request
exports.acceptFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const userId = req.user.id;

        const friendRequest = await FriendRequest.findById(requestId);

        if (!friendRequest) {
            return res.status(404).json({ message: "Friend request not found", data: null });
        }

        if (friendRequest.to.toString() !== userId) {
            return res.status(403).json({ message: "Not authorized", data: null });
        }

        // Add to friends list for both users
        await User.findByIdAndUpdate(userId, { $push: { friends: friendRequest.from } });
        await User.findByIdAndUpdate(friendRequest.from, { $push: { friends: userId } });

        // Update friend request status
        friendRequest.status = 'accepted';
        await friendRequest.save();

        // Remove from friendRequests array
        await User.findByIdAndUpdate(
            userId,
            { $pull: { friendRequests: { from: friendRequest.from } } }
        );

        return res.status(200).json({ 
            message: "Friend request accepted", 
            data: friendRequest 
        });
    } catch (error) {
        console.error("Accept friend request error:", error);
        return res.status(500).json({ message: "Internal server error", data: null });
    }
};

// Reject friend request
exports.rejectFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const userId = req.user.id;

        const friendRequest = await FriendRequest.findById(requestId);

        if (!friendRequest) {
            return res.status(404).json({ message: "Friend request not found", data: null });
        }

        if (friendRequest.to.toString() !== userId) {
            return res.status(403).json({ message: "Not authorized", data: null });
        }

        // Update friend request status
        friendRequest.status = 'rejected';
        await friendRequest.save();

        // Remove from friendRequests array
        await User.findByIdAndUpdate(
            userId,
            { $pull: { friendRequests: { from: friendRequest.from } } }
        );

        return res.status(200).json({ 
            message: "Friend request rejected", 
            data: null 
        });
    } catch (error) {
        console.error("Reject friend request error:", error);
        return res.status(500).json({ message: "Internal server error", data: null });
    }
};

// Unfriend user
exports.unfriend = async (req, res) => {
    try {
        const { friendId } = req.body;
        const userId = req.user.id;

        // Validate input
        if (!friendId) {
            return res.status(400).json({ message: "Friend ID is required", data: null });
        }

        if (userId === friendId) {
            return res.status(400).json({ message: "Cannot unfriend yourself", data: null });
        }

        // Check if they are friends
        const user = await User.findById(userId);
        const friendUser = await User.findById(friendId);

        if (!user || !friendUser) {
            return res.status(404).json({ message: "User not found", data: null });
        }

        if (!user.friends.includes(friendId)) {
            return res.status(400).json({ message: "Not friends with this user", data: null });
        }

        // Remove friend from both users' friend lists
        await User.findByIdAndUpdate(
            userId,
            { $pull: { friends: friendId } }
        );
        await User.findByIdAndUpdate(
            friendId,
            { $pull: { friends: userId } }
        );

        console.log(`User ${userId} unfriended ${friendId}`);

        return res.status(200).json({ 
            message: "Friend removed successfully", 
            data: null 
        });
    } catch (error) {
        console.error("Unfriend error:", error);
        return res.status(500).json({ message: "Internal server error", data: null });
    }
};

// Get friends list
exports.getFriends = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await User.findById(userId).populate('friends', '_id name email');

        if (!user) {
            return res.status(404).json({ message: "User not found", data: null });
        }

        return res.status(200).json({ 
            message: "Friends list fetched", 
            data: user.friends 
        });
    } catch (error) {
        console.error("Get friends error:", error);
        return res.status(500).json({ message: "Internal server error", data: null });
    }
};
