import React, { useContext } from "react";
import { Button, Alert } from "react-bootstrap";
import { API } from "../api/api";
import { ThemeContext } from "../context/ThemeContext";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

export const CommentsList = ({ postId, comments, onCommentDeleted }) => {
    const { user } = useSelector((store) => store.user);
    const { cardBg, textColor, borderColor } = useContext(ThemeContext);

    const handleDeleteComment = async (commentId) => {
        if (!window.confirm("Delete this comment?")) return;

        try {
            await API.delete(`/api/v1/post/${postId}/comment/${commentId}`);
            toast.success("Comment deleted");
            onCommentDeleted?.();
        } catch (error) {
            toast.error("Failed to delete comment");
        }
    };

    if (!comments || comments.length === 0) {
        return <Alert className="mt-3" style={{ backgroundColor: cardBg, color: textColor, borderColor: borderColor }}>No comments yet</Alert>;
    }

    return (
        <div className="mt-3">
            <h6 style={{ color: textColor }}>Comments ({comments.length})</h6>
            {comments.map((comment) => (
                <div key={comment._id} className="p-2 mb-2 rounded" style={{ backgroundColor: cardBg, borderLeft: `3px solid ${borderColor}` }}>
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <strong style={{ color: textColor }}>{comment.userName}</strong>
                            <p className="mb-1" style={{ color: textColor }}>{comment.text}</p>
                            <small style={{ color: textColor, opacity: 0.7 }}>
                                {new Date(comment.createdAt).toLocaleDateString()}
                            </small>
                        </div>
                        {user?.id === comment.user?._id && (
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteComment(comment._id)}
                            >
                                🗑️
                            </Button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};
