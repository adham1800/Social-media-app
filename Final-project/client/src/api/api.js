import axios from "axios";

const token = localStorage.getItem("token");

export const API = axios.create({
    baseURL: import.meta.env.VITE_SERVER_ORIGIN,
});


API.interceptors.request.use(
    (request) => {
        const token = localStorage.getItem("token");
        if (token) {
            request.headers['Authorization'] = `Bearer ${token}`;
        }
        return request;
    },
    (error) => {
        localStorage.removeItem("token");
        return Promise.reject(error);
    }
);

// Friend API endpoints
export const friendAPI = {
    searchUsers: (query) => API.get(`/api/v1/friend/search?query=${query}`),
    getUserProfile: (userId) => API.get(`/api/v1/friend/profile/${userId}`),
    sendFriendRequest: (toUserId) => API.post(`/api/v1/friend/request/send`, { toUserId }),
    getPendingRequests: () => API.get(`/api/v1/friend/request/pending`),
    acceptFriendRequest: (requestId) => API.put(`/api/v1/friend/request/${requestId}/accept`),
    rejectFriendRequest: (requestId) => API.put(`/api/v1/friend/request/${requestId}/reject`),
    unfriend: (friendId) => API.post(`/api/v1/friend/unfriend`, { friendId }),
    getFriends: (userId) => API.get(`/api/v1/friend/${userId}/friends`),
    getUserPosts: (userId) => API.get(`/api/v1/post/user/${userId}`),
    getPostNotifications: () => API.get(`/api/v1/post/notifications/posts`),
    clearPostNotification: (notificationId) => API.delete(`/api/v1/post/notifications/${notificationId}`),
};