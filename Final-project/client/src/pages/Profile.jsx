import React, { useEffect, useState, useContext } from "react";
import { Card, CardBody, CardSubtitle, CardTitle, Button, Image, Row, Col } from "react-bootstrap";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { API } from "../api/api";
import { ThemeContext } from "../context/ThemeContext";
import { login } from "../store/slices/userSlice";
import { errorHandler } from "../utils/error-handler";
import { PostForm } from "../components/PostForm";
import { PostCard } from "../components/PostCard";
import { ProfileEditForm } from "../components/ProfileEditForm";

export const Profile = () => {
    const { user } = useSelector((store) => store.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { cardBg, textColor, borderColor } = useContext(ThemeContext);
    const [loading, setLoading] = useState(true);
    const [posts, setPosts] = useState([]);
    const [postsLoading, setPostsLoading] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);

    const fetchUserPosts = async () => {
        try {
            setPostsLoading(true);
            const response = await API.get('/api/v1/post/user');
            setPosts(response.data?.data?.posts || []);
        } catch (error) {
            console.error("Error fetching posts:", error);
        } finally {
            setPostsLoading(false);
        }
    };

    const handleProfileUpdated = (updatedUser) => {
        if (updatedUser) {
            dispatch(login(updatedUser));
            setIsEditMode(false);
        } else {
            setIsEditMode(false);
        }
    };

    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/auth/login");
                return;
            }
            try {
                const response = await API.post('/api/v1/auth/verify-email');
                dispatch(login(response.data?.data?.user));
            } catch (error) {
                console.error("User verification failed:", error);
                localStorage.removeItem("token");
                navigate("/auth/login");
            } finally {
                setLoading(false);
            }
        };

        if (!user) {
            fetchUser();
        } else {
            setLoading(false);
            fetchUserPosts();
        }
    }, [dispatch, navigate, user]);

    if (loading) return <h1>Loading...</h1>;
    if (!user) return <h1>User not found</h1>;
    
    return (
        <div>
            {/* Profile Information Card */}
            <Card className="mb-4" style={{ backgroundColor: cardBg, borderColor: borderColor }}>
                <CardBody>
                    <Row className="align-items-center">
                        <Col md={3} className="text-center mb-3 mb-md-0">
                            {user?.profilePicture ? (
                                <Image 
                                    src={`http://localhost:5000${user.profilePicture}`}
                                    alt="Profile" 
                                    roundedCircle 
                                    style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                                />
                            ) : (
                                <div 
                                    style={{
                                        width: '150px',
                                        height: '150px',
                                        borderRadius: '50%',
                                        backgroundColor: '#ccc',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto'
                                    }}
                                >
                                    <span style={{ color: textColor }}>No Photo</span>
                                </div>
                            )}
                        </Col>
                        <Col md={9}>
                            <CardTitle><h1 style={{ color: textColor }}>{user?.name}</h1></CardTitle>
                            <CardSubtitle style={{ color: textColor, opacity: 0.7 }} className="mb-2">{user.email}</CardSubtitle>
                            
                            {user?.profession && (
                                <p style={{ color: textColor }}>
                                    <strong>Profession:</strong> {user.profession}
                                </p>
                            )}
                            
                            {user?.college && (
                                <p style={{ color: textColor }}>
                                    <strong>College:</strong> {user.college}
                                </p>
                            )}
                            
                            {user?.age && (
                                <p style={{ color: textColor }}>
                                    <strong>Age:</strong> {user.age}
                                </p>
                            )}
                            
                            {user?.bio && (
                                <p style={{ color: textColor }}>
                                    <strong>Bio:</strong> {user.bio}
                                </p>
                            )}

                            <Button 
                                variant="primary" 
                                onClick={() => setIsEditMode(!isEditMode)}
                                className="mt-2"
                            >
                                {isEditMode ? "Cancel Editing" : "Edit Profile"}
                            </Button>
                        </Col>
                    </Row>
                </CardBody>
            </Card>

            {/* Profile Edit Form - Show when in edit mode */}
            {isEditMode && (
                <ProfileEditForm user={user} onProfileUpdated={handleProfileUpdated} />
            )}

            {/* Post Form */}
            {!isEditMode && <PostForm onPostCreated={fetchUserPosts} />}

            {/* Posts Section */}
            <div className="mt-4">
                <h5 style={{ color: textColor }}>Your Posts</h5>
                {postsLoading ? (
                    <p style={{ color: textColor }}>Loading posts...</p>
                ) : posts.length === 0 ? (
                    <p style={{ color: textColor }}>No posts yet. Create one above!</p>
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
        </div>
    );
};