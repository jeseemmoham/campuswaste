import React, { useState, useEffect } from 'react';
import { getAllComplaints, updateComplaintStatus, deleteComplaint, getAnalytics, getImageUrl } from '../services/api';
import Spinner from '../components/Spinner';
import { toast } from 'react-toastify';
import { FiFileText, FiCheckCircle, FiClock, FiAlertTriangle, FiTrash2, FiRefreshCw } from 'react-icons/fi';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [resolveModal, setResolveModal] = useState({ open: false, complaintId: null });
    const [resolutionNote, setResolutionNote] = useState('');

    const fetchData = async () => {
        try {
            const params = {};
            if (statusFilter) params.status = statusFilter;

            const [complaintsRes, analyticsRes] = await Promise.all([
                getAllComplaints(params),
                getAnalytics(),
            ]);

            setComplaints(complaintsRes.data);
            setAnalytics(analyticsRes.data);
        } catch (err) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchData();
    }, [statusFilter]);

    const handleStatusUpdate = async (id, newStatus) => {
        if (newStatus === 'Resolved') {
            setResolveModal({ open: true, complaintId: id });
            setResolutionNote('');
            return;
        }
        try {
            await updateComplaintStatus(id, newStatus);
            toast.success(`Status updated to "${newStatus}"`);
            fetchData();
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const handleResolveSubmit = async () => {
        try {
            await updateComplaintStatus(resolveModal.complaintId, 'Resolved', resolutionNote);
            toast.success('Complaint resolved successfully!');
            setResolveModal({ open: false, complaintId: null });
            setResolutionNote('');
            fetchData();
        } catch (err) {
            toast.error('Failed to resolve complaint');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this complaint?')) return;
        try {
            await deleteComplaint(id);
            toast.success('Complaint deleted');
            fetchData();
        } catch (err) {
            toast.error('Failed to delete');
        }
    };

    // Chart data
    const locationChartData = {
        labels: analytics?.locationStats?.map((l) => l._id) || [],
        datasets: [
            {
                label: 'Complaints',
                data: analytics?.locationStats?.map((l) => l.count) || [],
                backgroundColor: [
                    '#16a34a', '#22c55e', '#4ade80', '#86efac', '#bbf7d0',
                    '#15803d', '#166534', '#14532d', '#a7f3d0', '#6ee7b7',
                ],
                borderRadius: 6,
            },
        ],
    };

    const statusChartData = {
        labels: analytics?.statusStats?.map((s) => s._id) || [],
        datasets: [
            {
                data: analytics?.statusStats?.map((s) => s.count) || [],
                backgroundColor: ['#f59e0b', '#3b82f6', '#16a34a'],
                borderWidth: 0,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                position: 'bottom',
                labels: { padding: 16, usePointStyle: true, font: { size: 12 } },
            },
        },
    };

    if (loading) return <Spinner />;

    const totalComplaints = analytics?.totalComplaints || 0;
    const pending = analytics?.statusStats?.find((s) => s._id === 'Pending')?.count || 0;
    const inProgress = analytics?.statusStats?.find((s) => s._id === 'In Progress')?.count || 0;
    const resolved = analytics?.statusStats?.find((s) => s._id === 'Resolved')?.count || 0;
    const degradableCount = analytics?.wasteTypeStats?.find((w) => w._id === 'Degradable')?.count || 0;
    const nonDegradableCount = analytics?.wasteTypeStats?.find((w) => w._id === 'Non-Degradable')?.count || 0;

    const wasteTypeChartData = {
        labels: analytics?.wasteTypeStats?.filter((w) => w._id !== 'Unknown').map((w) => w._id) || [],
        datasets: [
            {
                data: analytics?.wasteTypeStats?.filter((w) => w._id !== 'Unknown').map((w) => w.count) || [],
                backgroundColor: ['#16a34a', '#ef4444'],
                borderWidth: 0,
            },
        ],
    };

    return (
        <div className="page">
            <div className="page-header">
                <h1>Admin Dashboard</h1>
                <p>Manage urban waste reports and track analytics</p>
            </div>

            {/* Stats */}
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
                        <span className="stat-number">{pending}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon blue"><FiAlertTriangle /></div>
                    <div className="stat-info">
                        <h4>In Progress</h4>
                        <span className="stat-number">{inProgress}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green"><FiCheckCircle /></div>
                    <div className="stat-info">
                        <h4>Resolved</h4>
                        <span className="stat-number">{resolved}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green"><FiRefreshCw /></div>
                    <div className="stat-info">
                        <h4>Degradable</h4>
                        <span className="stat-number">{degradableCount}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon red"><FiTrash2 /></div>
                    <div className="stat-info">
                        <h4>Non-Degradable</h4>
                        <span className="stat-number">{nonDegradableCount}</span>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="charts-grid">
                <div className="chart-card">
                    <h3>📊 Complaints by Location</h3>
                    {analytics?.locationStats?.length > 0 ? (
                        <Bar data={locationChartData} options={chartOptions} />
                    ) : (
                        <p style={{ color: 'var(--text-light)', padding: '20px 0' }}>No data yet</p>
                    )}
                </div>
                <div className="chart-card">
                    <h3>📈 Status Distribution</h3>
                    {analytics?.statusStats?.length > 0 ? (
                        <Pie data={statusChartData} options={chartOptions} />
                    ) : (
                        <p style={{ color: 'var(--text-light)', padding: '20px 0' }}>No data yet</p>
                    )}
                </div>
            </div>

            {/* Waste Type Chart */}
            {(degradableCount > 0 || nonDegradableCount > 0) && (
                <div className="charts-grid" style={{ marginBottom: '24px' }}>
                    <div className="chart-card">
                        <h3>♻️ Waste Type Distribution</h3>
                        <Pie data={wasteTypeChartData} options={chartOptions} />
                    </div>
                </div>
            )}

            {/* Filter */}
            <div className="card" style={{ marginBottom: '24px' }}>
                <div className="card-header">
                    <h3>All Complaints</h3>
                </div>

                <div className="filter-bar">
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                        <option value="">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                </div>

                {/* Table */}
                {complaints.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📭</div>
                        <h3>No complaints found</h3>
                        <p>Adjust your filters or wait for new reports</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="complaints-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Location</th>
                                    <th>Reporter</th>
                                    <th>Severity</th>
                                    <th>Waste Type</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {complaints.map((c) => (
                                    <React.Fragment key={c._id}>
                                        <tr>
                                            <td>
                                                <img src={getImageUrl(c.imageUrl)} alt="waste" className="complaint-img" />
                                            </td>
                                            <td>
                                                {c.location}
                                                {c.latitude && c.longitude && (
                                                    <div style={{ fontSize: '0.7rem', marginTop: '2px' }}>
                                                        <a
                                                            href={`https://www.google.com/maps?q=${c.latitude},${c.longitude}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{ color: '#3b82f6', textDecoration: 'none' }}
                                                        >
                                                            📍 {c.latitude.toFixed(5)}, {c.longitude.toFixed(5)}
                                                        </a>
                                                    </div>
                                                )}
                                            </td>
                                            <td>{c.user?.name || 'Unknown'}</td>
                                            <td>
                                                <span className={`badge badge-${c.severity.toLowerCase()}`}>{c.severity}</span>
                                            </td>
                                            <td>
                                                {c.wasteType && c.wasteType !== 'Unknown' ? (
                                                    <span className={`badge badge-${c.wasteType === 'Degradable' ? 'degradable' : 'non-degradable'}`}>
                                                        {c.wasteType === 'Degradable' ? '🟢' : '🔴'} {c.wasteType}
                                                    </span>
                                                ) : (
                                                    <span className="badge badge-unknown">⚪ N/A</span>
                                                )}
                                            </td>
                                            <td>
                                                <select
                                                    className="form-control"
                                                    value={c.status}
                                                    onChange={(e) => handleStatusUpdate(c._id, e.target.value)}
                                                    style={{ width: '140px', padding: '6px 10px', fontSize: '0.8rem' }}
                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="Resolved">Resolved</option>
                                                </select>
                                            </td>
                                            <td style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                                                {new Date(c.createdAt).toLocaleDateString()}
                                            </td>
                                            <td>
                                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                        {c.status === 'Resolved' && (c.resolvedBy || c.resolutionNote) && (
                                            <tr className="resolution-row">
                                                <td colSpan="8">
                                                    <div className="resolution-info">
                                                        <span className="resolution-label">✅ Resolution:</span>
                                                        {c.resolvedBy && (
                                                            <span>Resolved by <strong>{c.resolvedBy.name || c.resolvedBy.email}</strong></span>
                                                        )}
                                                        {c.resolvedAt && (
                                                            <span>on {new Date(c.resolvedAt).toLocaleDateString()}</span>
                                                        )}
                                                        {c.resolutionNote && (
                                                            <span className="resolution-note">📝 {c.resolutionNote}</span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Resolution Modal */}
            {resolveModal.open && (
                <div className="resolution-modal-overlay" onClick={() => setResolveModal({ open: false, complaintId: null })}>
                    <div className="resolution-modal" onClick={(e) => e.stopPropagation()}>
                        <h3>✅ Resolve Complaint</h3>
                        <p style={{ color: 'var(--text-light)', marginBottom: '16px' }}>Add a note about the resolution action taken:</p>
                        <textarea
                            className="form-control"
                            placeholder="e.g. Waste collected and area cleaned by housekeeping team..."
                            value={resolutionNote}
                            onChange={(e) => setResolutionNote(e.target.value)}
                            rows={4}
                            style={{ marginBottom: '16px' }}
                        />
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button
                                className="btn btn-secondary"
                                onClick={() => setResolveModal({ open: false, complaintId: null })}
                            >
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={handleResolveSubmit}>
                                Confirm Resolution
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
