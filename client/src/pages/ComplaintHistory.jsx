import { useState, useEffect } from 'react';
import { getMyComplaints, getImageUrl } from '../services/api';
import Spinner from '../components/Spinner';

const ComplaintHistory = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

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

    const filtered = filter
        ? complaints.filter((c) => c.status === filter)
        : complaints;

    if (loading) return <Spinner />;

    return (
        <div className="page">
            <div className="page-header">
                <h1>Complaint History</h1>
                <p>Track all your submitted waste reports</p>
            </div>

            <div className="filter-bar">
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                </select>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                    {filtered.length} report{filtered.length !== 1 ? 's' : ''}
                </span>
            </div>

            {filtered.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <h3>No complaints found</h3>
                    <p>{filter ? 'Try a different filter' : 'You haven\'t submitted any reports yet'}</p>
                </div>
            ) : (
                <div className="complaint-list">
                    {filtered.map((c) => (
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
    );
};

export default ComplaintHistory;
