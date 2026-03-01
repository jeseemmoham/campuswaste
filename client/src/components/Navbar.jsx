import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX } from 'react-icons/fi';
import { FaRecycle } from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setMenuOpen(false);
    };

    const isActive = (path) => location.pathname === path ? 'active' : '';

    if (!user) return null;

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-brand">
                    <span className="brand-icon"><FaRecycle /></span>
                    Smart City Waste
                </Link>

                <button className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? <FiX /> : <FiMenu />}
                </button>

                <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
                    {user.role === 'student' ? (
                        <>
                            <Link to="/" className={isActive('/')} onClick={() => setMenuOpen(false)}>Dashboard</Link>
                            <Link to="/report" className={isActive('/report')} onClick={() => setMenuOpen(false)}>Report Waste</Link>
                            <Link to="/history" className={isActive('/history')} onClick={() => setMenuOpen(false)}>History</Link>
                            <Link to="/leaderboard" className={isActive('/leaderboard')} onClick={() => setMenuOpen(false)}>Leaderboard</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/admin" className={isActive('/admin')} onClick={() => setMenuOpen(false)}>Dashboard</Link>
                            <Link to="/leaderboard" className={isActive('/leaderboard')} onClick={() => setMenuOpen(false)}>Leaderboard</Link>
                        </>
                    )}
                    <button className="btn-logout" onClick={handleLogout}>Logout</button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
