import { useEffect, useState, useContext } from 'react';
import { Badge, Dropdown, ListGroup, Button } from 'react-bootstrap';
import { BiBell } from 'react-icons/bi';
import { useNavigate } from 'react-router-dom';
import { API } from '../api/api';
import { ThemeContext } from '../context/ThemeContext';
import toast from 'react-hot-toast';

export default function NotificationCenter() {
    const [friendRequests, setFriendRequests] = useState([]);
    const [postNotifications, setPostNotifications] = useState([]);
    const [likeNotifications, setLikeNotifications] = useState([]);
    const [commentNotifications, setCommentNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { textColor } = useContext(ThemeContext);

    useEffect(() => {
        fetchNotifications();
        // Poll for new notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchNotifications = async () => {
        try {
            const response = await API.get('/api/v1/auth/notifications');
            const data = response.data.data;
            
            setLikeNotifications(data.likeNotifications || []);
            setCommentNotifications(data.commentNotifications || []);
            setPostNotifications(data.postNotifications || []);
            
            const total = (data.unreadCount?.likes || 0) + (data.unreadCount?.comments || 0) + (data.postNotifications?.length || 0);
            setUnreadCount(total);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const handleMarkAsRead = async (notificationType, notificationId) => {
        try {
            await API.post('/api/v1/auth/notifications/mark-read', {
                notificationType,
                notificationId
            });
            fetchNotifications();
        } catch (error) {
            console.error('Error marking notification as read:', error);
            toast.error('Failed to mark notification');
        }
    };

    const handleClearNotification = async (notificationType, notificationId) => {
        try {
            await API.post('/api/v1/auth/notifications/clear', {
                notificationType,
                notificationId
            });
            fetchNotifications();
        } catch (error) {
            console.error('Error clearing notification:', error);
            toast.error('Failed to clear notification');
        }
    };

    const handleViewPost = (postId) => {
        navigate(`/post/${postId}`);
    };

    return (
        <Dropdown drop="down">
            <Dropdown.Toggle
                variant="link"
                id="notification-bell"
                className="position-relative p-0"
                style={{ color: textColor }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.7')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
                <BiBell size={24} />
                {unreadCount > 0 && (
                    <Badge
                        bg="danger"
                        className="position-absolute rounded-circle"
                        style={{ top: '-8px', right: '-8px' }}
                    >
                        {unreadCount}
                    </Badge>
                )}
            </Dropdown.Toggle>

            <Dropdown.Menu align="start" className="p-0" style={{ width: '400px', maxHeight: '600px', overflowY: 'auto', marginLeft: '-120px' }}>
                {friendRequests.length === 0 && postNotifications.length === 0 && likeNotifications.length === 0 && commentNotifications.length === 0 ? (
                    <Dropdown.Item disabled>
                        <span className="text-muted">No notifications</span>
                    </Dropdown.Item>
                ) : (
                    <div>
                        {/* Like Notifications Section */}
                        {likeNotifications.length > 0 && (
                            <>
                                <Dropdown.Header style={{ color: textColor }}>❤️ Likes</Dropdown.Header>
                                <Dropdown.Divider className="my-0" />
                                <ListGroup variant="flush">
                                    {likeNotifications.map((notification) => (
                                        <div
                                            key={notification._id}
                                            className={`p-3 d-flex flex-column gap-2 border-bottom ${!notification.isRead ? 'bg-light' : ''}`}
                                            style={{ borderColor: '#e9ecef' }}
                                        >
                                            <div className="flex-grow-1">
                                                <p
                                                    className={`mb-0 ${!notification.isRead ? 'fw-bold' : ''}`}
                                                    style={{ fontSize: '14px', color: textColor }}
                                                >
                                                    <strong>{notification.fromName}</strong> liked your post
                                                </p>
                                            </div>
                                            <div className="d-flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="primary"
                                                    onClick={() => handleViewPost(notification.post._id)}
                                                    className="flex-grow-1"
                                                    style={{ fontSize: '12px', padding: '4px 8px' }}
                                                >
                                                    View Post
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline-secondary"
                                                    onClick={() => handleClearNotification('like', notification._id)}
                                                    style={{ fontSize: '12px', padding: '4px 8px' }}
                                                >
                                                    ✕
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </ListGroup>
                            </>
                        )}

                        {/* Comment Notifications Section */}
                        {commentNotifications.length > 0 && (
                            <>
                                <Dropdown.Header style={{ color: textColor, marginTop: likeNotifications.length > 0 ? '10px' : '0' }}>
                                    💬 Comments
                                </Dropdown.Header>
                                <Dropdown.Divider className="my-0" />
                                <ListGroup variant="flush">
                                    {commentNotifications.map((notification) => (
                                        <div
                                            key={notification._id}
                                            className={`p-3 d-flex flex-column gap-2 border-bottom ${!notification.isRead ? 'bg-light' : ''}`}
                                            style={{ borderColor: '#e9ecef' }}
                                        >
                                            <div className="flex-grow-1">
                                                <p
                                                    className={`mb-2 ${!notification.isRead ? 'fw-bold' : ''}`}
                                                    style={{ fontSize: '14px', color: textColor }}
                                                >
                                                    <strong>{notification.fromName}</strong> commented on your post
                                                </p>
                                                <p
                                                    className="mb-0 ps-2"
                                                    style={{
                                                        fontSize: '13px',
                                                        color: textColor,
                                                        opacity: 0.8,
                                                        fontStyle: 'italic',
                                                        borderLeft: '3px solid #0d6efd'
                                                    }}
                                                >
                                                    "{notification.commentText}"
                                                </p>
                                            </div>
                                            <div className="d-flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="primary"
                                                    onClick={() => handleViewPost(notification.post._id)}
                                                    className="flex-grow-1"
                                                    style={{ fontSize: '12px', padding: '4px 8px' }}
                                                >
                                                    View Post
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline-secondary"
                                                    onClick={() => handleClearNotification('comment', notification._id)}
                                                    style={{ fontSize: '12px', padding: '4px 8px' }}
                                                >
                                                    ✕
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </ListGroup>
                            </>
                        )}

                        {/* Post Notifications Section */}
                        {postNotifications.length > 0 && (
                            <>
                                <Dropdown.Header style={{ color: textColor, marginTop: (likeNotifications.length > 0 || commentNotifications.length > 0) ? '10px' : '0' }}>
                                    📝 Friend Posts
                                </Dropdown.Header>
                                <Dropdown.Divider className="my-0" />
                                <ListGroup variant="flush">
                                    {postNotifications.map((notification) => (
                                        <div
                                            key={notification._id}
                                            className="p-3 d-flex flex-column gap-2 border-bottom"
                                            style={{ borderColor: '#e9ecef' }}
                                        >
                                            <div className="flex-grow-1">
                                                <p
                                                    className="mb-2"
                                                    style={{ fontSize: '14px', color: textColor }}
                                                >
                                                    <strong>{notification.fromName}</strong> posted something new
                                                </p>
                                                <p
                                                    className="mb-0 text-muted"
                                                    style={{ fontSize: '12px' }}
                                                >
                                                    {new Date(notification.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="d-flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="primary"
                                                    onClick={() => handleViewPost(notification.post._id)}
                                                    className="flex-grow-1"
                                                    style={{ fontSize: '12px', padding: '4px 8px' }}
                                                >
                                                    View Post
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline-secondary"
                                                    onClick={() => handleClearNotification('post', notification._id)}
                                                    style={{ fontSize: '12px', padding: '4px 8px' }}
                                                >
                                                    ✕
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </ListGroup>
                            </>
                        )}
                    </div>
                )}
            </Dropdown.Menu>
        </Dropdown>
    );
}
