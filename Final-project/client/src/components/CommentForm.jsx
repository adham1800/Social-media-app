import React, { useState, useContext } from "react";
import { Form, Button } from "react-bootstrap";
import { API } from "../api/api";
import { ThemeContext } from "../context/ThemeContext";
import toast from "react-hot-toast";

export const CommentForm = ({ postId, onCommentAdded }) => {
    const [commentText, setCommentText] = useState("");
    const [loading, setLoading] = useState(false);
    const { inputBg, inputBorder, textColor } = useContext(ThemeContext);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!commentText.trim()) {
            toast.error("Comment cannot be empty");
            return;
        }

        try {
            setLoading(true);
            await API.post(`/api/v1/post/${postId}/comment`, { text: commentText });
            toast.success("Comment added!");
            setCommentText("");
            onCommentAdded?.();
        } catch (error) {
            const message = error.response?.data?.message || "Failed to add comment";
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Form onSubmit={handleSubmit} className="mt-3">
            <Form.Group>
                <Form.Control
                    type="text"
                    placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    disabled={loading}
                    size="sm"
                    style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                />
            </Form.Group>
            <Button
                variant="primary"
                size="sm"
                type="submit"
                disabled={loading}
                className="mt-2"
            >
                {loading ? "Posting..." : "Comment"}
            </Button>
        </Form>
    );
};
