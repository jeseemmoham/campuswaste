import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyComplaints, getImageUrl } from '../services/api';
import Spinner from '../components/Spinner';
import { FiFileText, FiCheckCircle, FiClock, FiAward } from 'react-icons/fi';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data } = await getMyComplaints();
                setComplaints(data);
            } catch (err) {
                console.error('Failed to fetch complaints', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const totalComplaints = complaints.length;
    const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;
    const pendingCount = complaints.filter((c) => c.status === 'Pending').length;

    if (loading) return <Spinner />;

    return (
        <div className="page">
            <div className="page-header">
                <h1>Welcome, {user?.name} 👋</h1>
                <p>Here's an overview of your waste reports</p>
            </div>

            <div className="stat-grid">
                <div className="stat-card">
                    <div className="stat-icon green"><FiFileText /></div>
                    <div className="stat-info">
                        <h4>Total Reports</h4>
                        <span className="stat-number">{totalComplaints}</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon yellow"><FiClock /></div>
                    <div className="stat-info">
                        <h4>Pending</h4>
                        <span className="stat-number">{pendingCount}</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon blue"><FiCheckCircle /></div>
                    <div className="stat-info">
                        <h4>Resolved</h4>
                        <span className="stat-number">{resolvedCount}</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green"><FiAward /></div>
                    <div className="stat-info">
                        <h4>Your Points</h4>
                        <span className="stat-number">{user?.points || 0}</span>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
                <Link to="/report" className="btn btn-primary btn-lg">🗑️ Report Waste</Link>
                <Link to="/history" className="btn btn-secondary btn-lg">📋 View History</Link>
                <Link to="/leaderboard" className="btn btn-secondary btn-lg">🏆 Leaderboard</Link>
            </div>

            {/* Recent Complaints */}
            <div className="card">
                <div className="card-header">
                    <h3>Recent Reports</h3>
                    <Link to="/history" className="btn btn-sm btn-secondary">View All</Link>
                </div>

                {complaints.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📭</div>
                        <h3>No reports yet</h3>
                        <p>Start by reporting a waste issue in the city</p>
                    </div>
                ) : (
                    <div className="complaint-list">
                        {complaints.slice(0, 5).map((c) => (
                            <div key={c._id} className="complaint-card">
                                <img src={getImageUrl(c.imageUrl)} alt="waste" className="complaint-thumb" />
                                <div className="complaint-body">
                                    <h4>📍 {c.location}</h4>
                                    {c.latitude && c.longitude && (
                                        <a
                                            href={`https://www.google.com/maps?q=${c.latitude},${c.longitude}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ fontSize: '0.75rem', color: '#3b82f6', textDecoration: 'none' }}
                                        >
                                            📍 View on Map ({c.latitude.toFixed(5)}, {c.longitude.toFixed(5)})
                                        </a>
                                    )}
                                    <p>{c.description}</p>
                                    <div className="complaint-meta">
                                        <span className={`badge badge-${c.status.toLowerCase().replace(' ', '-')}`}>
                                            {c.status}
                                        </span>
                                        <span className={`badge badge-${c.severity.toLowerCase()}`}>
                                            {c.severity}
                                        </span>
                                        {c.wasteType && c.wasteType !== 'Unknown' ? (
                                            <span className={`badge badge-${c.wasteType === 'Degradable' ? 'degradable' : 'non-degradable'}`}>
                                                {c.wasteType === 'Degradable' ? '🟢' : '🔴'} {c.wasteType} {c.confidence ? `(${Math.round(c.confidence * 100)}%)` : ''}
                                            </span>
                                        ) : (
                                            <span className="badge badge-unknown">⚪ AI analysis unavailable</span>
                                        )}
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                                            {new Date(c.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    {c.status === 'Resolved' && (c.resolvedBy || c.resolutionNote) && (
                                        <div className="resolution-info" style={{ marginTop: '10px' }}>
                                            <span className="resolution-label">✅ Resolved</span>
                                            {c.resolvedBy && (
                                                <span> by <strong>{c.resolvedBy.name}</strong></span>
                                            )}
                                            {c.resolvedAt && (
                                                <span> on {new Date(c.resolvedAt).toLocaleDateString()}</span>
                                            )}
                                            {c.resolutionNote && (
                                                <span className="resolution-note">📝 {c.resolutionNote}</span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
