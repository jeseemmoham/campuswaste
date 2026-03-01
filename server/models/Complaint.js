const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        imageUrl: {
            type: String,
            required: [true, 'Please provide an image'],
        },
        location: {
            type: String,
            required: [true, 'Please provide a location'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Please provide a description'],
            trim: true,
        },
        status: {
            type: String,
            enum: ['Pending', 'In Progress', 'Resolved'],
            default: 'Pending',
        },
        severity: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Critical'],
            default: 'Medium',
        },
        wasteType: {
            type: String,
            enum: ['Degradable', 'Non-Degradable', 'Unknown'],
            default: 'Unknown',
        },
        confidence: {
            type: Number,
            default: 0,
        },
        resolvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        resolutionNote: {
            type: String,
            trim: true,
        },
        resolvedAt: {
            type: Date,
        },
        latitude: {
            type: Number,
            default: null,
        },
        longitude: {
            type: Number,
            default: null,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Complaint', complaintSchema);
