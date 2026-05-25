import React, { useContext } from "react";
import { Container } from "react-bootstrap";
import { Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import { ThemeContext } from "../context/ThemeContext";
import { Register } from "../pages/Register";
import { Login } from "../pages/Login";
import { Profile } from "../pages/Profile";
import { Home } from "../pages/Home";
import UserProfile from "../pages/UserProfile";
import PostDetail from "../pages/PostDetail";

const AppBody = () => {
    const { isLoggedIn } = useSelector((store) => store.user);
    const { bgColor, textColor } = useContext(ThemeContext);
    
    return (
        <Container className="my-4 min-vh-100" style={{ backgroundColor: bgColor, color: textColor }}>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/auth/register" element={<Register />} />
                <Route path="/auth/login" element={<Login />} />
                <Route path="/post/:postId" element={<PostDetail />} />
                {isLoggedIn && (
                    <>
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/profile/:userId" element={<UserProfile />} />
                    </>
                )}
                <Route path="*" element={<h1>Not Found page</h1>} />
            </Routes>
        </Container>
    )
}

export default AppBody;