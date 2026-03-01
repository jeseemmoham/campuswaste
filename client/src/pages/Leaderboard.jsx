import { useState, useEffect } from 'react';
import { getLeaderboard } from '../services/api';
import Spinner from '../components/Spinner';
import { FiAward } from 'react-icons/fi';

const Leaderboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data } = await getLeaderboard();
                setUsers(data);
            } catch (err) {
                console.error('Failed to fetch leaderboard', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getRankClass = (index) => {
        if (index === 0) return 'gold';
        if (index === 1) return 'silver';
        if (index === 2) return 'bronze';
        return 'default';
    };

    const getMedal = (index) => {
        if (index === 0) return '🥇';
        if (index === 1) return '🥈';
        if (index === 2) return '🥉';
        return `#${index + 1}`;
    };

    if (loading) return <Spinner />;

    return (
        <div className="page">
            <div className="page-header">
                <h1>🏆 Leaderboard</h1>
                <p>Top city waste reporters ranked by points</p>
            </div>

            {users.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon"><FiAward /></div>
                    <h3>No data yet</h3>
                    <p>Start reporting waste to earn points and climb the leaderboard!</p>
                </div>
            ) : (
                <div className="leaderboard-list">
                    {users.map((u, index) => (
                        <div key={u._id} className="leaderboard-item">
                            <span className={`leaderboard-rank ${getRankClass(index)}`}>
                                {getMedal(index)}
                            </span>
                            <div className="leaderboard-info">
                                <h4>{u.name}</h4>
                                <p>{u.email}</p>
                            </div>
                            <span className="leaderboard-points">{u.points} pts</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Leaderboard;
