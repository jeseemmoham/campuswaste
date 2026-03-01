const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    timeout: 120000, // 120 seconds for slow connections
});

// Verify config loaded
console.log('Cloudinary configured for cloud:', process.env.CLOUDINARY_CLOUD_NAME || 'NOT SET');

module.exports = cloudinary;
