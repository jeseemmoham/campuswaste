const Complaint = require('../models/Complaint');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');
const path = require('path');
const { classifyWaste } = require('../services/wasteClassifier');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Helper: upload buffer to Cloudinary
const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: 'smart-waste', resource_type: 'image' },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );
        stream.end(buffer);
    });
};

// Helper: save image locally as fallback
const saveLocally = (file) => {
    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = path.join(uploadsDir, filename);
    fs.writeFileSync(filepath, file.buffer);
    return `/uploads/${filename}`;
};

// @desc    Create a complaint
// @route   POST /api/complaints
// @access  Private
const createComplaint = async (req, res) => {
    try {
        const { location, description, severity, latitude, longitude } = req.body;

        if (!location || !description) {
            return res.status(400).json({ message: 'Location and description are required' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image' });
        }

        let imageUrl = '';

        // Try Cloudinary first, fall back to local storage
        try {
            const result = await uploadToCloudinary(req.file.buffer);
            imageUrl = result.secure_url;
            console.log('Image uploaded to Cloudinary');
        } catch (uploadError) {
            console.warn('Cloudinary failed, saving locally:', uploadError.message || uploadError);
            imageUrl = saveLocally(req.file);
            console.log('Image saved locally:', imageUrl);
        }

        // AI Waste Classification (safe — never breaks the flow)
        let wasteType = 'Unknown';
        let confidence = 0;
        try {
            const classification = await classifyWaste(imageUrl);
            wasteType = classification.wasteType;
            confidence = classification.confidence;
        } catch (classifyError) {
            console.warn('Waste classification skipped:', classifyError.message || classifyError);
        }

        const complaint = await Complaint.create({
            user: req.user._id,
            imageUrl,
            location,
            description,
            severity: severity || 'Medium',
            wasteType,
            confidence,
            latitude: latitude ? parseFloat(latitude) : null,
            longitude: longitude ? parseFloat(longitude) : null,
        });

        // Award 10 points for reporting
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $inc: { points: 10 } },
            { new: true }
        );

        const populated = await Complaint.findById(complaint._id).populate('user', 'name email');

        res.status(201).json({ complaint: populated, updatedPoints: updatedUser.points });
    } catch (error) {
        console.error('Create complaint error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all complaints (Admin)
// @route   GET /api/complaints
// @access  Private/Admin
const getAllComplaints = async (req, res) => {
    try {
        const { status, severity } = req.query;
        const filter = {};

        if (status) filter.status = status;
        if (severity) filter.severity = severity;

        const complaints = await Complaint.find(filter)
            .populate('user', 'name email')
            .populate('resolvedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged-in user's complaints
// @route   GET /api/complaints/my
// @access  Private
const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ user: req.user._id })
            .populate('resolvedBy', 'name')
            .sort({ createdAt: -1 });

        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private/Admin
const updateStatus = async (req, res) => {
    try {
        const { status, resolutionNote } = req.body;

        if (!status || !['Pending', 'In Progress', 'Resolved'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }

        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        complaint.status = status;

        // Track resolution details
        if (status === 'Resolved') {
            complaint.resolvedBy = req.user._id;
            complaint.resolvedAt = new Date();
            if (resolutionNote) {
                complaint.resolutionNote = resolutionNote;
            }
            // Award 5 bonus points to the reporter
            await User.findByIdAndUpdate(complaint.user, { $inc: { points: 5 } });
        } else {
            // Clear resolution fields if moving away from Resolved
            complaint.resolvedBy = undefined;
            complaint.resolvedAt = undefined;
            complaint.resolutionNote = undefined;
        }

        await complaint.save();

        const updated = await Complaint.findById(complaint._id)
            .populate('user', 'name email')
            .populate('resolvedBy', 'name email');
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private/Admin
const deleteComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        await Complaint.findByIdAndDelete(req.params.id);
        res.json({ message: 'Complaint deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get complaint analytics
// @route   GET /api/complaints/analytics
// @access  Private/Admin
const getAnalytics = async (req, res) => {
    try {
        const [statusStats, locationStats, severityStats, wasteTypeStats, totalComplaints] = await Promise.all([
            Complaint.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            Complaint.aggregate([
                { $group: { _id: '$location', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 10 },
            ]),
            Complaint.aggregate([
                { $group: { _id: '$severity', count: { $sum: 1 } } },
            ]),
            Complaint.aggregate([
                { $group: { _id: '$wasteType', count: { $sum: 1 } } },
            ]),
            Complaint.countDocuments(),
        ]);

        res.json({
            totalComplaints,
            statusStats,
            locationStats,
            severityStats,
            wasteTypeStats,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createComplaint,
    getAllComplaints,
    getMyComplaints,
    updateStatus,
    deleteComplaint,
    getAnalytics,
};
