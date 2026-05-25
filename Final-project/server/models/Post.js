const { Schema, model } = require('mongoose');

const postSchema = new Schema({
    text: { type: String, required: true },
    image: { type: String, default: null },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    comments: [
        {
            user: { type: Schema.Types.ObjectId, ref: 'User' },
            userName: { type: String },
            text: { type: String },
            createdAt: { type: Date, default: Date.now }
        }
    ],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

exports.Post = model("Post", postSchema);
