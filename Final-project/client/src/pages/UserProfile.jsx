import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Button, Row, Col, Spinner } from 'react-bootstrap';
import { friendAPI } from '../api/api';
import { ThemeContext } from '../context/ThemeContext';
import { PostCard } from '../components/PostCard';
import toast from 'react-hot-toast';

export default function UserProfile() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const { cardBg, textColor, borderColor } = useContext(ThemeContext);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [friendRequestSent, setFriendRequestSent] = useState(false);
    const [isFriend, setIsFriend] = useState(false);
    const [posts, setPosts] = useState([]);
    const [loadingPosts, setLoadingPosts] = useState(false);

    const fetchUserProfile = async () => {
        try {
            setLoading(true);
            const response = await friendAPI.getUserProfile(userId);
            setUser(response.data.data);
            setFriendRequestSent(response.data.data.friendRequestSent);
            setIsFriend(response.data.data.isFriend);
        } catch (error) {
            console.error('Error fetching user profile:', error);
            toast.error('Failed to load user profile');
        } finally {
            setLoading(false);
        }
    };

    const fetchUserPosts = async () => {
        try {
            setLoadingPosts(true);
            const response = await friendAPI.getUserPosts(userId);
            setPosts(response.data?.data?.posts || []);
        } catch (error) {
            console.error('Error fetching user posts:', error);
            toast.error('Failed to load posts');
        } finally {
            setLoadingPosts(false);
        }
    };

    useEffect(() => {
        fetchUserProfile();
    }, [userId]);

    useEffect(() => {
        if (isFriend) {
            fetchUserPosts();
        }
    }, [isFriend]);

    const handleSendFriendRequest = async () => {
        try {
            await friendAPI.sendFriendRequest(userId);
            setFriendRequestSent(true);
            toast.success('Friend request sent!');
        } catch (error) {
            console.error('Error sending friend request:', error);
            toast.error(error.response?.data?.message || 'Failed to send friend request');
        }
    };

    const handleUnfriend = async () => {
        try {
            await friendAPI.unfriend(userId);
            setIsFriend(false);
            setPosts([]);
            toast.success('Friend removed');
            // Refresh profile data
            fetchUserProfile();
        } catch (error) {
            console.error('Error removing friend:', error);
            toast.error(error.response?.data?.message || 'Failed to remove friend');
        }
    };

    if (loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                <Spinner animation="border" role="status" />
            </Container>
        );
    }

    if (!user) {
        return (
            <Container className="mt-5">
                <Card bg="danger" text="white">
                    <Card.Body>User not found</Card.Body>
                </Card>
            </Container>
        );
    }

    return (
        <Container style={{ marginTop: '40px', marginBottom: '40px' }}>
            <Row>
                <Col md={8} className="mx-auto">
                    <Card style={{ boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)', border: 'none', borderRadius: '12px', backgroundColor: cardBg }}>
                        <Card.Body style={{ padding: '40px' }}>
                            <div style={{ textAlign: 'center', marginBottom: '30px', paddingBottom: '20px', borderBottom: `2px solid ${borderColor}` }}>
                                <h2 style={{ fontWeight: 'bold', color: textColor, marginBottom: '8px' }}>
                                    {user.name}
                                </h2>
                                <p style={{ color: textColor, fontSize: '16px', margin: 0, opacity: 0.7 }}>
                                    {user.email}
                                </p>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '30px', flexWrap: 'wrap' }}>
                                {!isFriend && !friendRequestSent && (
                                    <Button
                                        variant="primary"
                                        onClick={handleSendFriendRequest}
                                        style={{ padding: '10px 30px', fontWeight: '500', borderRadius: '8px' }}
                                    >
                                        Add Friend
                                    </Button>
                                )}

                                {friendRequestSent && !isFriend && (
                                    <Button
                                        variant="warning"
                                        disabled
                                        style={{ padding: '10px 30px', fontWeight: '500', borderRadius: '8px' }}
                                    >
                                        Friend Request Sent
                                    </Button>
                                )}

                                {isFriend && (
                                    <>
                                        <Button
                                            variant="success"
                                            disabled
                                            style={{ padding: '10px 30px', fontWeight: '500', borderRadius: '8px' }}
                                        >
                                            ✓ Friends
                                        </Button>
                                        <Button
                                            variant="danger"
                                            onClick={handleUnfriend}
                                            style={{ padding: '10px 30px', fontWeight: '500', borderRadius: '8px' }}
                                        >
                                            Unfriend
                                        </Button>
                                    </>
                                )}
                            </div>
                        </Card.Body>
                    </Card>

                    {isFriend && (
                        <div style={{ marginTop: '40px' }}>
                            <h4 style={{ fontWeight: 'bold', marginBottom: '20px', color: textColor }}>Posts</h4>
                            {loadingPosts ? (
                                <div className="d-flex justify-content-center">
                                    <Spinner animation="border" role="status" />
                                </div>
                            ) : posts.length === 0 ? (
                                <Card style={{ backgroundColor: cardBg }}>
                                    <Card.Body style={{ textAlign: 'center', color: textColor, opacity: 0.7 }}>
                                        No posts yet
                                    </Card.Body>
                                </Card>
                            ) : (
                                posts.map((post) => (
                                    <PostCard 
                                        key={post._id} 
                                        post={post}
                                        onPostUpdated={fetchUserPosts}
                                    />
                                ))
                            )}
                        </div>
                    )}
                </Col>
            </Row>
        </Container>
    );
}
