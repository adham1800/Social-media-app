import React, { useState, useContext } from "react";
import { Card, Button, Row, Col, Image } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { API } from "../api/api";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { ThemeContext } from "../context/ThemeContext";
import { CommentForm } from "./CommentForm";
import { CommentsList } from "./CommentsList";

export const PostCard = ({ post, onPostUpdated }) => {
    const { user } = useSelector((store) => store.user);
    const navigate = useNavigate();
    const { cardBg, textColor, borderColor } = useContext(ThemeContext);
    const [isLiked, setIsLiked] = useState(post?.likes?.some(like => like?._id === user?.id));
    const [likesCount, setLikesCount] = useState(post?.likes?.length || 0);
    const [showComments, setShowComments] = useState(false);

    const isAuthor = user?.id === post?.author?._id || user?.id === post?.author;

    const handleToggleLike = async () => {
        try {
            const response = await API.post(`/api/v1/post/${post._id}/like`);
            setIsLiked(!isLiked);
            setLikesCount(response.data?.data?.post?.likes?.length || 0);
            onPostUpdated?.();
        } catch (error) {
            toast.error("Failed to update like");
        }
    };

    const handleDeletePost = async () => {
        if (!window.confirm("Are you sure you want to delete this post?")) return;
        
        try {
            await API.delete(`/api/v1/post/${post._id}`);
            toast.success("Post deleted successfully");
            onPostUpdated?.();
        } catch (error) {
            toast.error("Failed to delete post");
        }
    };

    const handlePostClick = (e) => {
        // Don't navigate if clicking on buttons
        if (e.target.closest('button')) return;
        navigate(`/post/${post._id}`);
    };

    return (
        <Card 
            className="mb-3" 
            style={{ 
                backgroundColor: cardBg, 
                color: textColor, 
                borderColor: borderColor, 
                borderWidth: '1px',
                cursor: 'pointer',
                transition: 'box-shadow 0.2s'
            }}
            onClick={handlePostClick}
            onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.15)'}
            onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
        >
            <Card.Body>
                <Row className="mb-3">
                    <Col>
                        <Card.Title style={{ color: textColor }}>{post?.authorName}</Card.Title>
                        <Card.Subtitle style={{ color: textColor, opacity: 0.7 }}>
                            {new Date(post?.createdAt).toLocaleDateString()}
                        </Card.Subtitle>
                    </Col>
                    <Col xs="auto">
                        {isAuthor && (
                            <Button 
                                variant="danger" 
                                size="sm"
                                onClick={handleDeletePost}
                            >
                                🗑️ Delete
                            </Button>
                        )}
                    </Col>
                </Row>
                <p style={{ color: textColor }}>{post?.text}</p>
                
                {post?.image && (
                    <div className="mt-3 mb-3">
                        <Image 
                            src={`http://localhost:5000${post.image}`}
                            alt="Post" 
                            fluid 
                            rounded
                            style={{ maxHeight: '400px', objectFit: 'cover' }}
                        />
                    </div>
                )}
                
                <div className="mt-3">
                    <Button 
                        variant={isLiked ? "danger" : "outline-danger"}
                        size="sm"
                        className="me-2"
                        onClick={handleToggleLike}
                    >
                        {isLiked ? "❤️" : "🤍"} {likesCount} Likes
                    </Button>
                    <Button 
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => setShowComments(!showComments)}
                    >
                        💬 {post?.comments?.length || 0} Comments
                    </Button>
                </div>

                {showComments && (
                    <div className="mt-3">
                        {user && <CommentForm postId={post._id} onCommentAdded={onPostUpdated} />}
                        <CommentsList 
                            postId={post._id}
                            comments={post?.comments}
                            onCommentDeleted={onPostUpdated}
                        />
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};
