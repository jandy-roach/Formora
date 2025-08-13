// src/components/Navbar.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, User, LogOut, Settings, BarChart3, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Failed to log out');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="gaming-title">Formora</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="navbar-menu">
          {currentUser ? (
            <>
              <Link to="/dashboard" className="nav-link">
                <BarChart3 size={18} />
                Dashboard
              </Link>
              <div className="nav-dropdown">
                <button className="nav-link dropdown-toggle">
                  <PlusCircle size={18} />
                  Create
                </button>
                <div className="dropdown-menu">
                  <Link to="/create-poll" className="dropdown-item">
                    Create Poll
                  </Link>
                  <Link to="/create-form" className="dropdown-item">
                    Create Form
                  </Link>
                </div>
              </div>
              <div className="user-menu">
                <button 
                  className="user-avatar"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                >
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt="Avatar" />
                  ) : (
                    <User size={20} />
                  )}
                </button>
                {isUserMenuOpen && (
                  <div className="user-dropdown">
                    <div className="user-info">
                      <p className="user-name">{currentUser.displayName || currentUser.email}</p>
                      <p className="user-email">{currentUser.email}</p>
                    </div>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item" onClick={handleLogout}>
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/signup" className="btn btn-primary">Sign Up</Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-btn"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="mobile-menu">
          {currentUser ? (
            <>
              <Link to="/dashboard" className="mobile-nav-link">
                <BarChart3 size={18} />
                Dashboard
              </Link>
              <Link to="/create-poll" className="mobile-nav-link">
                Create Poll
              </Link>
              <Link to="/create-form" className="mobile-nav-link">
                Create Form
              </Link>
              <div className="mobile-user-info">
                <p>{currentUser.displayName || currentUser.email}</p>
              </div>
              <button className="mobile-nav-link logout-btn" onClick={handleLogout}>
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-nav-link">Login</Link>
              <Link to="/signup" className="mobile-nav-link">Sign Up</Link>
            </>
          )}
        </div>
      )}

      <style jsx>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          background: rgba(10, 10, 10, 0.9);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid var(--border);
        }

        .navbar-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 70px;
        }

        .navbar-brand {
          font-size: 24px;
          font-weight: 900;
          text-decoration: none;
        }

        .navbar-menu {
          display: flex;
          align-items: center;
          gap: 24px;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.3s ease;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 14px;
        }

        .nav-link:hover {
          color: var(--text-primary);
        }

        .nav-dropdown {
          position: relative;
        }

        .dropdown-toggle::after {
          content: '↓';
          margin-left: 4px;
          font-size: 12px;
        }

        .nav-dropdown:hover .dropdown-menu {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }

        .dropdown-menu {
          position: absolute;
          top: 100%;
          left: 0;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 8px;
          min-width: 150px;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-10px);
          transition: all 0.3s ease;
          box-shadow: var(--shadow);
        }

        .dropdown-item {
          display: block;
          padding: 8px 12px;
          color: var(--text-secondary);
          text-decoration: none;
          border-radius: 4px;
          transition: all 0.3s ease;
          background: none;
          border: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          font-size: 14px;
        }

        .dropdown-item:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
        }

        .auth-links {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .user-menu {
          position: relative;
        }

        .user-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--accent-primary);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          transition: all 0.3s ease;
        }

        .user-avatar:hover {
          background: var(--accent-secondary);
        }

        .user-avatar img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .user-dropdown {
          position: absolute;
          top: 100%;
          right: 0;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 12px;
          min-width: 200px;
          box-shadow: var(--shadow);
          margin-top: 8px;
        }

        .user-info {
          padding-bottom: 8px;
        }

        .user-name {
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 4px;
        }

        .user-email {
          font-size: 12px;
          color: var(--text-secondary);
        }

        .dropdown-divider {
          height: 1px;
          background: var(--border);
          margin: 8px 0;
        }

        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          color: var(--text-primary);
          cursor: pointer;
        }

        .mobile-menu {
          display: none;
          background: var(--bg-secondary);
          border-top: 1px solid var(--border);
          padding: 20px;
        }

        .mobile-nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 0;
          color: var(--text-secondary);
          text-decoration: none;
          border-bottom: 1px solid var(--border);
          background: none;
          border: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          font-size: 16px;
        }

        .mobile-nav-link:hover {
          color: var(--text-primary);
        }

        .mobile-nav-link:last-child {
          border-bottom: none;
        }

        .mobile-user-info {
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
        }

        .mobile-user-info p {
          color: var(--text-primary);
          font-weight: 500;
        }

        .logout-btn {
          color: var(--error) !important;
        }

        @media (max-width: 768px) {
          .navbar-menu {
            display: none;
          }

          .mobile-menu-btn {
            display: block;
          }

          .mobile-menu {
            display: block;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;