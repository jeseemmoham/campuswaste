import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createComplaint } from '../services/api';
import { toast } from 'react-toastify';
import { FiUploadCloud, FiMapPin } from 'react-icons/fi';

const ReportWaste = () => {
    const [formData, setFormData] = useState({
        location: '',
        description: '',
        severity: 'Medium',
    });
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [gpsCoords, setGpsCoords] = useState({ latitude: null, longitude: null });
    const [gpsStatus, setGpsStatus] = useState('detecting'); // 'detecting' | 'success' | 'denied' | 'unavailable'
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const { updatePoints } = useAuth();

    // Capture GPS location on mount
    useEffect(() => {
        if (!navigator.geolocation) {
            setGpsStatus('unavailable');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setGpsCoords({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                });
                setGpsStatus('success');
            },
            (error) => {
                console.warn('Geolocation error:', error.message);
                if (error.code === error.PERMISSION_DENIED) {
                    setGpsStatus('denied');
                    toast.info('📍 Location permission denied. You can still submit reports manually.');
                } else {
                    setGpsStatus('unavailable');
                }
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Image must be under 5 MB');
                return;
            }
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!image) {
            toast.error('Please upload an image');
            return;
        }

        setLoading(true);
        try {
            const data = new FormData();
            data.append('image', image);
            data.append('location', formData.location);
            data.append('description', formData.description);
            data.append('severity', formData.severity);

            // Attach GPS coordinates if available
            if (gpsCoords.latitude !== null && gpsCoords.longitude !== null) {
                data.append('latitude', gpsCoords.latitude);
                data.append('longitude', gpsCoords.longitude);
            }

            const response = await createComplaint(data);
            // Update points in auth context
            if (response.data.updatedPoints !== undefined) {
                updatePoints(response.data.updatedPoints);
            }
            toast.success('Waste report submitted! +10 points 🎉');
            navigate('/history');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit report');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <div className="page-header">
                <h1>Report Waste</h1>
                <p>Help keep our city clean by reporting waste issues</p>
            </div>

            <div className="card" style={{ maxWidth: '640px' }}>
                <form onSubmit={handleSubmit}>
                    {/* Image Upload */}
                    <div className="form-group">
                        <label>Upload Photo</label>
                        <div
                            className="file-upload"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                            {preview ? (
                                <img src={preview} alt="Preview" className="preview-img" />
                            ) : (
                                <>
                                    <div className="upload-icon"><FiUploadCloud /></div>
                                    <p>Click to upload an image (max 5 MB)</p>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Location */}
                    <div className="form-group">
                        <label>Location</label>
                        <input
                            type="text"
                            name="location"
                            className="form-control"
                            placeholder="e.g. Library Entrance, Cafeteria Block B"
                            value={formData.location}
                            onChange={handleChange}
                            required
                        />
                        {/* GPS Status Indicator */}
                        <div style={{ marginTop: '6px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FiMapPin size={14} />
                            {gpsStatus === 'detecting' && <span style={{ color: '#f59e0b' }}>📡 Detecting GPS location...</span>}
                            {gpsStatus === 'success' && (
                                <span style={{ color: '#16a34a' }}>
                                    ✅ GPS: {gpsCoords.latitude?.toFixed(5)}, {gpsCoords.longitude?.toFixed(5)}
                                </span>
                            )}
                            {gpsStatus === 'denied' && <span style={{ color: '#ef4444' }}>⚠️ GPS permission denied — text location will be used</span>}
                            {gpsStatus === 'unavailable' && <span style={{ color: '#64748b' }}>GPS not available on this device</span>}
                        </div>
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            className="form-control"
                            placeholder="Describe the waste issue in detail"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Severity */}
                    <div className="form-group">
                        <label>Severity</label>
                        <select name="severity" className="form-control" value={formData.severity} onChange={handleChange}>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Submitting...' : '🗑️ Submit Report'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ReportWaste;
