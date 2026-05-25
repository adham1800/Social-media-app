const { Schema, model } = require('mongoose');
const userSchema = new Schema ({
    name: {type: String, required : true},
    email: {type: String, unique: true, required : true},
    password: {type: String, required : true},
    role: {type: String, enum: ["user", "admin"],default:"user"},
    profilePicture: {type: String, default: null},
    profession: {type: String, default: null},
    college: {type: String, default: null},
    age: {type: Number, default: null},
    bio: {type: String, default: null},
    friends: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    friendRequests: [
        {
            from: { type: Schema.Types.ObjectId, ref: 'User' },
            fromName: { type: String },
            createdAt: { type: Date, default: Date.now }
        }
    ],
    postNotifications: [
        {
            post: { type: Schema.Types.ObjectId, ref: 'Post' },
            fromName: { type: String },
            fromId: { type: Schema.Types.ObjectId, ref: 'User' },
            isRead: { type: Boolean, default: false },
            createdAt: { type: Date, default: Date.now }
        }
    ],
    likeNotifications: [
        {
            post: { type: Schema.Types.ObjectId, ref: 'Post' },
            fromName: { type: String },
            fromId: { type: Schema.Types.ObjectId, ref: 'User' },
            isRead: { type: Boolean, default: false },
            createdAt: { type: Date, default: Date.now }
        }
    ],
    commentNotifications: [
        {
            post: { type: Schema.Types.ObjectId, ref: 'Post' },
            fromName: { type: String },
            fromId: { type: Schema.Types.ObjectId, ref: 'User' },
            commentText: { type: String },
            isRead: { type: Boolean, default: false },
            createdAt: { type: Date, default: Date.now }
        }
    ]
}, { timestamps: true });
exports.User = model("User", userSchema);