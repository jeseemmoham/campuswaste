const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
    createComplaint,
    getAllComplaints,
    getMyComplaints,
    updateStatus,
    deleteComplaint,
    getAnalytics,
} = require('../controllers/complaintController');

// Analytics must come before :id routes to avoid conflict
router.get('/analytics', protect, adminOnly, getAnalytics);
router.get('/my', protect, getMyComplaints);
router.get('/', protect, adminOnly, getAllComplaints);
router.post('/', protect, upload.single('image'), createComplaint);
router.put('/:id/status', protect, adminOnly, updateStatus);
router.delete('/:id', protect, adminOnly, deleteComplaint);

module.exports = router;
