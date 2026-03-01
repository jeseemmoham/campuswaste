import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Resolve image URL — local uploads need the server base URL prepended
export const getImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `http://localhost:5000${url}`;
};

// Attach JWT token to every request
API.interceptors.request.use((config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
});

// ============ AUTH ============
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);

// ============ COMPLAINTS ============
export const createComplaint = (formData) =>
    API.post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

export const getAllComplaints = (params) => API.get('/complaints', { params });
export const getMyComplaints = () => API.get('/complaints/my');
export const updateComplaintStatus = (id, status, resolutionNote) =>
    API.put(`/complaints/${id}/status`, { status, resolutionNote });
export const deleteComplaint = (id) => API.delete(`/complaints/${id}`);
export const getAnalytics = () => API.get('/complaints/analytics');

// ============ USERS ============
export const getLeaderboard = () => API.get('/users/leaderboard');

export default API;
