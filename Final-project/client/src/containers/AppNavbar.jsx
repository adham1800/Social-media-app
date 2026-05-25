import React, { useContext } from 'react';
import { useSelector } from 'react-redux';
import { Container, Navbar, Nav } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { BiMoon, BiSun } from 'react-icons/bi';
import { logout } from '../store/slices/userSlice';
import { useDispatch } from 'react-redux';
import { ThemeContext } from '../context/ThemeContext';
import UnifiedSearch from '../components/UnifiedSearch';
import NotificationCenter from '../components/NotificationCenter';

const AppNavbar = () => {
    const {isLoggedIn} = useSelector((store) => store.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isDarkMode, toggleTheme, navBg, textColor } = useContext(ThemeContext);
    function handleLogout() {
        localStorage.removeItem("token");
        dispatch(logout());
        navigate("/auth/login");
    }
    return (
        <Navbar style={{ backgroundColor: navBg, color: textColor, borderBottom: `1px solid ${isDarkMode ? '#404040' : '#e9ecef'}` }} expand="md">
            <Container fluid>
                <Navbar.Brand style={{ color: textColor, fontWeight: 'bold', fontSize: '24px' }}>Social Media App</Navbar.Brand>
                <Navbar.Toggle style={{ borderColor: textColor }} />
                <Navbar.Collapse>
                    <Nav className="ms-auto d-flex align-items-center gap-3">
                        {isLoggedIn && (
                            <UnifiedSearch />
                        )}
                        {isLoggedIn && (
                            <NotificationCenter />
                        )}
                        <button
                            onClick={toggleTheme}
                            style={{
                                backgroundColor: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '20px',
                                color: textColor,
                                padding: '5px',
                                display: 'flex',
                                alignItems: 'center'
                            }}
                            title={isDarkMode ? 'Light Mode' : 'Dark Mode'}
                        >
                            {isDarkMode ? <BiSun size={24} /> : <BiMoon size={24} />}
                        </button>
                        {isLoggedIn && (
                        <Nav.Item>
                            <Nav.Link to="/" as={Link} style={{ color: textColor }}>
                                Home
                            </Nav.Link>
                        </Nav.Item>
                        )}
                        {isLoggedIn && (
                            <Nav.Item>
                                <Nav.Link to="/profile" as={Link} style={{ color: textColor }}>
                                    Profile
                                </Nav.Link>
                            </Nav.Item>
                        )}
                        {isLoggedIn && (
                            <Nav.Item>
                                <Nav.Link onClick={handleLogout} style={{cursor: 'pointer', color: textColor}}>
                                    Logout
                                </Nav.Link>
                            </Nav.Item>
                        )}
                        {!isLoggedIn && (
                            <Nav.Item>
                                <Nav.Link to="/auth/register" as={Link} style={{ color: textColor }}>
                                    Register
                                </Nav.Link>
                            </Nav.Item>
                        )}
                        {!isLoggedIn && (
                            <Nav.Item>
                                <Nav.Link to="/auth/login" as={Link} style={{ color: textColor }}>
                                    Login
                                </Nav.Link>
                            </Nav.Item>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}

export default AppNavbar;