import { useState, useContext } from 'react';
import { Form, ListGroup, Card, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { API, friendAPI } from '../api/api';
import { ThemeContext } from '../context/ThemeContext';
import toast from 'react-hot-toast';

export default function UnifiedSearch() {
    const [searchQuery, setSearchQuery] = useState('');
    const [userResults, setUserResults] = useState([]);
    const [postResults, setPostResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const { cardBg, textColor, borderColor, inputBg, inputBorder } = useContext(ThemeContext);
    const navigate = useNavigate();

    const handleSearch = async (e) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (query.trim().length === 0) {
            setUserResults([]);
            setPostResults([]);
            return;
        }

        setIsLoading(true);
        try {
            // Search both users and posts in parallel
            const [usersResponse, postsResponse] = await Promise.all([
                friendAPI.searchUsers(query).catch(() => ({ data: { data: [] } })),
                API.get(`/api/v1/post/search?query=${query}`).catch(() => ({ data: { data: [] } }))
            ]);

            setUserResults(usersResponse.data.data || []);
            setPostResults(postsResponse.data.data || []);
        } catch (error) {
            console.error('Search error:', error);
            toast.error('Failed to search');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUserClick = (userId) => {
        navigate(`/profile/${userId}`);
        setSearchQuery('');
        setUserResults([]);
        setPostResults([]);
    };

    const handlePostClick = (postId) => {
        navigate(`/post/${postId}`);
        setSearchQuery('');
        setUserResults([]);
        setPostResults([]);
    };

    const hasResults = userResults.length > 0 || postResults.length > 0;

    return (
        <div style={{ position: 'relative', width: '100%', maxWidth: '450px' }}>
            <Form.Control
                placeholder="Search users or posts..."
                value={searchQuery}
                onChange={handleSearch}
                style={{
                    borderRadius: '20px',
                    padding: '10px 20px',
                    fontSize: '14px',
                    backgroundColor: inputBg,
                    borderColor: inputBorder,
                    color: textColor
                }}
            />

            {isLoading && (
                <div style={{ fontSize: '14px', color: textColor, opacity: 0.7, padding: '8px' }}>
                    Searching...
                </div>
            )}

            {hasResults && (
                <Card
                    style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        maxHeight: '500px',
                        overflowY: 'auto',
                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                        backgroundColor: cardBg,
                        border: `1px solid ${borderColor}`,
                        borderRadius: '10px',
                        zIndex: 1000,
                        marginTop: '10px'
                    }}
                >
                    {/* Users Section */}
                    {userResults.length > 0 && (
                        <>
                            <div style={{ padding: '10px 15px', backgroundColor: borderColor, color: textColor, fontSize: '12px', fontWeight: 'bold' }}>
                                👥 USERS
                            </div>
                            <ListGroup variant="flush">
                                {userResults.map((user) => (
                                    <ListGroup.Item
                                        key={`user-${user._id}`}
                                        onClick={() => handleUserClick(user._id)}
                                        style={{
                                            cursor: 'pointer',
                                            transition: 'background-color 0.2s',
                                            backgroundColor: cardBg,
                                            borderColor: borderColor,
                                            color: textColor,
                                            padding: '12px 15px'
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = borderColor)}
                                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = cardBg)}
                                    >
                                        <div>
                                            <strong style={{ color: textColor }}>{user.name}</strong>
                                            <p style={{ fontSize: '12px', marginTop: '4px', color: textColor, opacity: 0.7, margin: 0 }}>
                                                {user.email}
                                            </p>
                                        </div>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        </>
                    )}

                    {/* Posts Section */}
                    {postResults.length > 0 && (
                        <>
                            <div style={{ padding: '10px 15px', backgroundColor: borderColor, color: textColor, fontSize: '12px', fontWeight: 'bold', marginTop: userResults.length > 0 ? '5px' : '0' }}>
                                📝 POSTS
                            </div>
                            <ListGroup variant="flush">
                                {postResults.map((post) => (
                                    <ListGroup.Item
                                        key={`post-${post._id}`}
                                        onClick={() => handlePostClick(post._id)}
                                        style={{
                                            cursor: 'pointer',
                                            transition: 'background-color 0.2s',
                                            backgroundColor: cardBg,
                                            borderColor: borderColor,
                                            color: textColor,
                                            padding: '12px 15px'
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = borderColor)}
                                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = cardBg)}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                            <div style={{ flex: 1 }}>
                                                <strong style={{ color: textColor }}>{post.authorName}</strong>
                                                <p style={{ color: textColor, marginTop: '4px', marginBottom: '4px', fontSize: '13px' }}>
                                                    {post.text.substring(0, 50)}...
                                                </p>
                                                <small style={{ color: textColor, opacity: 0.6, fontSize: '11px' }}>
                                                    {new Date(post.createdAt).toLocaleDateString()}
                                                </small>
                                            </div>
                                            <Badge bg="primary" style={{ marginLeft: '10px' }}>
                                                {post.comments?.length || 0}
                                            </Badge>
                                        </div>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        </>
                    )}
                </Card>
            )}

            {searchQuery && !hasResults && !isLoading && (
                <div style={{ fontSize: '14px', color: textColor, opacity: 0.7, padding: '8px' }}>
                    No results found
                </div>
            )}
        </div>
    );
}
