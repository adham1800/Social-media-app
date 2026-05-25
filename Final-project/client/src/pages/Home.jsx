import React, { useEffect, useState, useContext } from "react";
import { Container } from "react-bootstrap";
import { API } from "../api/api";
import { PostCard } from "../components/PostCard";
import { PostForm } from "../components/PostForm";
import { useSelector } from "react-redux";
import { ThemeContext } from "../context/ThemeContext";

export const Home = () => {
    const { isLoggedIn } = useSelector((store) => store.user);
    const { textColor } = useContext(ThemeContext);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const response = await API.get("/api/v1/post/all");
            setPosts(response.data?.data?.posts || []);
        } catch (error) {
            console.error("Error fetching posts:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    return (
        <div>
            {isLoggedIn && <PostForm onPostCreated={fetchPosts} />}
            
            <div className="mt-4">
                {loading ? (
                    <h5 style={{ color: textColor }}>Loading posts...</h5>
                ) : posts.length === 0 ? (
                    <h5 style={{ color: textColor }}>No posts yet. Be the first to post!</h5>
                ) : (
                    posts.map((post) => (
                        <PostCard 
                            key={post._id} 
                            post={post}
                            onPostUpdated={fetchPosts}
                        />
                    ))
                )}
            </div>
        </div>
    );
};
