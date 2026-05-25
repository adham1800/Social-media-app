import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Button, Row, Col, Spinner } from 'react-bootstrap';
import { API } from '../api/api';
import { ThemeContext } from '../context/ThemeContext';
import { useSelector } from 'react-redux';
import { CommentForm } from '../components/CommentForm';
import { CommentsList } from '../components/CommentsList';
import toast from 'react-hot-toast';

export default function PostDetail() {
    const { postId } = useParams();
    const navigate = useNavigate();
    const { user } = useSelector((store) => store.user);
    const { cardBg, textColor, borderColor } = useContext(ThemeContext);
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isLiked, setIsLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);

    const fetchPost = async () => {
        try {
            setLoading(true);
            const response = await API.get(`/api/v1/post/${postId}`);
            setPost(response.data?.data?.post);
            setIsLiked(response.data?.data?.post?.likes?.some(like => like?._id === user?.id));
            setLikesCount(response.data?.data?.post?.likes?.length || 0);
        } catch (error) {
            console.error('Error fetching post:', error);
            toast.error('Failed to load post');
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPost();
    }, [postId]);

    const handleToggleLike = async () => {
        try {
            const response = await API.post(`/api/v1/post/${postId}/like`);
            setIsLiked(!isLiked);
            setLikesCount(response.data?.data?.post?.likes?.length || 0);
        } catch (error) {
            toast.error('Failed to update like');
        }
    };

    const handleDeletePost = async () => {
        if (!window.confirm('Are you sure you want to delete this post?')) return;
        
        try {
            await API.delete(`/api/v1/post/${postId}`);
            toast.success('Post deleted successfully');
            navigate('/');
        } catch (error) {
            toast.error('Failed to delete post');
        }
    };

    const isAuthor = user?.id === post?.author?._id || user?.id === post?.author;

    if (loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <Spinner animation="border" role="status" />
            </Container>
        );
    }

    if (!post) {
        return (
            <Container className="mt-5">
                <Card bg="danger" text="white">
                    <Card.Body>Post not found</Card.Body>
                </Card>
            </Container>
        );
    }

    return (
        <Container style={{ marginTop: '40px', marginBottom: '40px' }}>
            <Row>
                <Col md={8} className="mx-auto">
                    <Card style={{ backgroundColor: cardBg, borderColor: borderColor, borderWidth: '1px' }}>
                        <Card.Body style={{ padding: '30px' }}>
                            <Row className="mb-3">
                                <Col>
                                    <Card.Title style={{ color: textColor, fontSize: '24px' }}>{post?.authorName}</Card.Title>
                                    <Card.Subtitle style={{ color: textColor, opacity: 0.7 }}>
                                        {new Date(post?.createdAt).toLocaleDateString()} at {new Date(post?.createdAt).toLocaleTimeString()}
                                    </Card.Subtitle>
                                </Col>
                                <Col xs="auto">
                                    {isAuthor && (
                                        <Button 
                                            variant="danger" 
                                            onClick={handleDeletePost}
                                        >
                                            🗑️ Delete
                                        </Button>
                                    )}
                                </Col>
                            </Row>

                            <p style={{ color: textColor, fontSize: '16px', marginTop: '20px', lineHeight: '1.6' }}>
                                {post?.text}
                            </p>

                            <div className="mt-4">
                                <Button 
                                    variant={isLiked ? "danger" : "outline-danger"}
                                    className="me-2"
                                    onClick={handleToggleLike}
                                >
                                    {isLiked ? "❤️" : "🤍"} {likesCount} Likes
                                </Button>
                                <Button 
                                    variant="outline-secondary"
                                >
                                    💬 {post?.comments?.length || 0} Comments
                                </Button>
                            </div>

                            <div className="mt-5" style={{ borderTop: `1px solid ${borderColor}`, paddingTop: '20px' }}>
                                <h5 style={{ color: textColor, marginBottom: '20px' }}>Comments</h5>
                                {user && <CommentForm postId={postId} onCommentAdded={fetchPost} />}
                                <CommentsList 
                                    postId={postId}
                                    comments={post?.comments}
                                    onCommentDeleted={fetchPost}
                                />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}
