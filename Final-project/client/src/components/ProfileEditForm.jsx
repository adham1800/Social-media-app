import React, { useState, useContext } from "react";
import { Form, Button, Card, Image, Row, Col } from "react-bootstrap";
import { API } from "../api/api";
import { ThemeContext } from "../context/ThemeContext";
import toast from "react-hot-toast";

export const ProfileEditForm = ({ user, onProfileUpdated }) => {
    const [formData, setFormData] = useState({
        name: user?.name || "",
        profession: user?.profession || "",
        college: user?.college || "",
        age: user?.age || "",
        bio: user?.bio || "",
    });
    const [profilePicture, setProfilePicture] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(user?.profilePicture || null);
    const [loading, setLoading] = useState(false);
    const { cardBg, textColor, inputBg, inputBorder } = useContext(ThemeContext);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error("Image size must be less than 5MB");
                return;
            }
            setProfilePicture(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            const updateFormData = new FormData();
            updateFormData.append('name', formData.name);
            updateFormData.append('profession', formData.profession);
            updateFormData.append('college', formData.college);
            updateFormData.append('age', formData.age);
            updateFormData.append('bio', formData.bio);
            
            if (profilePicture) {
                updateFormData.append('profilePicture', profilePicture);
            }

            const response = await API.put("/api/v1/auth/update-profile", updateFormData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            toast.success("Profile updated successfully!");
            onProfileUpdated(response.data?.data?.user);
        } catch (error) {
            const message = error.response?.data?.message || "Failed to update profile";
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="mb-4" style={{ backgroundColor: cardBg, borderColor: inputBorder }}>
            <Card.Body>
                <h5 className="mb-4" style={{ color: textColor }}>Edit Profile</h5>
                
                <Form onSubmit={handleSubmit}>
                    {/* Profile Picture Section */}
                    <Form.Group className="mb-4">
                        <Form.Label style={{ color: textColor }}>Profile Picture</Form.Label>
                        <div className="d-flex align-items-center gap-3 mb-3">
                            {previewUrl && (
                                <Image 
                                    src={previewUrl}  
                                    roundedCircle 
                                    style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                                />
                            )}
                            <Form.Control
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                disabled={loading}
                                style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                            />
                        </div>
                    </Form.Group>

                    {/* Name */}
                    <Form.Group className="mb-3">
                        <Form.Label style={{ color: textColor }}>Name</Form.Label>
                        <Form.Control
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="Your name"
                            disabled={loading}
                            style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                        />
                    </Form.Group>

                    {/* Age and Profession in one row */}
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: textColor }}>Age</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleInputChange}
                                    placeholder="Your age"
                                    disabled={loading}
                                    style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                                />
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: textColor }}>Profession</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="profession"
                                    value={formData.profession}
                                    onChange={handleInputChange}
                                    placeholder="Your profession"
                                    disabled={loading}
                                    style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    {/* College */}
                    <Form.Group className="mb-3">
                        <Form.Label style={{ color: textColor }}>College/University</Form.Label>
                        <Form.Control
                            type="text"
                            name="college"
                            value={formData.college}
                            onChange={handleInputChange}
                            placeholder="Your college or university"
                            disabled={loading}
                            style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                        />
                    </Form.Group>

                    {/* Bio */}
                    <Form.Group className="mb-3">
                        <Form.Label style={{ color: textColor }}>Bio</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            name="bio"
                            value={formData.bio}
                            onChange={handleInputChange}
                            placeholder="Write something about yourself..."
                            disabled={loading}
                            style={{ backgroundColor: inputBg, borderColor: inputBorder, color: textColor }}
                        />
                    </Form.Group>

                    {/* Buttons */}
                    <div className="d-flex gap-2">
                        <Button 
                            variant="primary" 
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </Button>
                        <Button 
                            variant="secondary" 
                            onClick={() => onProfileUpdated(null)}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
};
