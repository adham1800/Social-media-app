import React, { useState, useContext } from "react";
import { Form, Button, Card, Image } from "react-bootstrap";
import { API } from "../api/api";
import { ThemeContext } from "../context/ThemeContext";
import toast from "react-hot-toast";

export const PostForm = ({ onPostCreated }) => {
    const [text, setText] = useState("");
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const { cardBg, textColor, inputBg, inputBorder } = useContext(ThemeContext);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error("Image size must be less than 5MB");
                return;
            }
            setImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setImage(null);
        setImagePreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!text.trim()) {
            toast.error("Post cannot be empty");
            return;
        }

        try {
            setLoading(true);
            const formData = new FormData();
            formData.append('text', text);
            if (image) {
                formData.append('image', image);
            }

            await API.post("/api/v1/post/create", formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            toast.success("Post created successfully!");
            setText("");
            setImage(null);
            setImagePreview(null);
            onPostCreated?.();
        } catch (error) {
            const message = error.response?.data?.message || "Failed to create post";
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="mb-4" style={{ backgroundColor: cardBg, borderColor: inputBorder }}>
            <Card.Body>
                <h5 className="mb-3" style={{ color: textColor }}>Create a Post</h5>
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Control
                            as="textarea"
                            rows={3}
                            placeholder="What's on your mind?"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            disabled={loading}
                            style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                        />
                    </Form.Group>

                    {imagePreview && (
                        <Form.Group className="mb-3">
                            <div className="mb-2">
                                <Image 
                                    src={imagePreview} 
                                    alt="Preview" 
                                    rounded 
                                    style={{ maxWidth: '200px', maxHeight: '200px' }}
                                />
                            </div>
                            <Button 
                                variant="danger" 
                                size="sm"
                                onClick={handleRemoveImage}
                                disabled={loading}
                            >
                                Remove Image
                            </Button>
                        </Form.Group>
                    )}

                    <Form.Group className="mb-3">
                        <Form.Label style={{ color: textColor }}>Add Image</Form.Label>
                        <Form.Control
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            disabled={loading}
                            style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                        />
                        <Form.Text style={{ color: textColor }}>
                            Max file size: 5MB.
                        </Form.Text>
                    </Form.Group>

                    <Button 
                        variant="primary" 
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Posting..." : "Post"}
                    </Button>
                </Form>
            </Card.Body>
        </Card>
    );
};
