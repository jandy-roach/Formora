// src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useApp } from '../contexts/AppContext';
import { getUserPolls, getUserForms } from '../services/firebaseService';
import { BarChart3, Users, Clock, Plus, Eye, Settings, Trash2, Copy, QrCode } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { currentUser } = useAuth();
  const { dispatch } = useApp();
  const [polls, setPolls] = useState([]);
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('polls');
  const [stats, setStats] = useState({
    totalPolls: 0,
    totalForms: 0,
    totalVotes: 0,
    totalResponses: 0
  });

  useEffect(() => {
    fetchUserData();
  }, [currentUser]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      const [userPolls, userForms] = await Promise.all([
        getUserPolls(currentUser.uid),
        getUserForms(currentUser.uid)
      ]);
      
      setPolls(userPolls);
      setForms(userForms);
      
      // Calculate stats
      const totalVotes = userPolls.reduce((sum, poll) => sum + (poll.totalVotes || 0), 0);
      const totalResponses = userForms.reduce((sum, form) => sum + (form.totalResponses || 0), 0);
      
      setStats({
        totalPolls: userPolls.length,
        totalForms: userForms.length,
        totalVotes,
        totalResponses
      });
      
      dispatch({ type: 'SET_POLLS', payload: userPolls });
      dispatch({ type: 'SET_FORMS', payload: userForms });
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Link copied to clipboard!');
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (item) => {
    if (!item.isActive) return 'text-red-400';
    if (item.deadline && new Date() > item.deadline.toDate()) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getStatusText = (item) => {
    if (!item.isActive) return 'Closed';
    if (item.deadline && new Date() > item.deadline.toDate()) return 'Expired';
    return 'Active';
  };

  if (loading) {
    return <LoadingSpinner text="Loading your dashboard..." />;
  }

  return (
    <div className="dashboard">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title gaming-title">Welcome back, {currentUser.displayName || 'User'}!</h1>
            <p className="dashboard-subtitle">Manage your polls and forms</p>
          </div>
          <div className="dashboard-actions">
            <Link to="/create-poll" className="btn btn-primary">
              <Plus size={18} />
              Create Poll
            </Link>
            <Link to="/create-form" className="btn btn-secondary">
              <Plus size={18} />
              Create Form
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card card">
            <div className="stat-icon">
              <BarChart3 size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalPolls}</div>
              <div className="stat-label">Total Polls</div>
            </div>
          </div>
          <div className="stat-card card">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalVotes}</div>
              <div className="stat-label">Total Votes</div>
            </div>
          </div>
          <div className="stat-card card">
            <div className="stat-icon">
              <BarChart3 size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalForms}</div>
              <div className="stat-label">Total Forms</div>
            </div>
          </div>
          <div className="stat-card card">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalResponses}</div>
              <div className="stat-label">Form Responses</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`tab-button ${activeTab === 'polls' ? 'active' : ''}`}
            onClick={() => setActiveTab('polls')}
          >
            <BarChart3 size={18} />
            My Polls ({polls.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'forms' ? 'active' : ''}`}
            onClick={() => setActiveTab('forms')}
          >
            <BarChart3 size={18} />
            My Forms ({forms.length})
          </button>
        </div>

        {/* Content */}
        <div className="dashboard-content">
          {activeTab === 'polls' ? (
            <div className="polls-grid">
              {polls.length === 0 ? (
                <div className="empty-state">
                  <BarChart3 size={48} />
                  <h3>No polls yet</h3>
                  <p>Create your first poll to get started</p>
                  <Link to="/create-poll" className="btn btn-primary">
                    Create Poll
                  </Link>
                </div>
              ) : (
                polls.map((poll) => (
                  <div key={poll.id} className="item-card card">
                    <div className="item-header">
                      <h3 className="item-title">{poll.title}</h3>
                      <span className={`item-status ${getStatusColor(poll)}`}>
                        {getStatusText(poll)}
                      </span>
                    </div>
                    
                    <div className="item-meta">
                      <div className="meta-item">
                        <Users size={16} />
                        <span>{poll.totalVotes || 0} votes</span>
                      </div>
                      <div className="meta-item">
                        <Clock size={16} />
                        <span>Created {formatDate(poll.createdAt)}</span>
                      </div>
                    </div>

                    <div className="item-actions">
                      <Link
                        to={`/poll/${poll.id}/results`}
                        className="action-btn"
                        title="View Results"
                      >
                        <Eye size={16} />
                      </Link>
                      <button
                        onClick={() => copyToClipboard(`${window.location.origin}/poll/${poll.id}`)}
                        className="action-btn"
                        title="Copy Link"
                      >
                        <Copy size={16} />
                      </button>
                      <button
                        className="action-btn"
                        title="QR Code"
                      >
                        <QrCode size={16} />
                      </button>
                      <button
                        className="action-btn"
                        title="Settings"
                      >
                        <Settings size={16} />
                      </button>
                      <button
                        className="action-btn danger"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="forms-grid">
              {forms.length === 0 ? (
                <div className="empty-state">
                  <BarChart3 size={48} />
                  <h3>No forms yet</h3>
                  <p>Create your first form to collect responses</p>
                  <Link to="/create-form" className="btn btn-primary">
                    Create Form
                  </Link>
                </div>
              ) : (
                forms.map((form) => (
                  <div key={form.id} className="item-card card">
                    <div className="item-header">
                      <h3 className="item-title">{form.title}</h3>
                      <span className={`item-status ${getStatusColor(form)}`}>
                        {getStatusText(form)}
                      </span>
                    </div>
                    
                    <div className="item-meta">
                      <div className="meta-item">
                        <Users size={16} />
                        <span>{form.totalResponses || 0} responses</span>
                      </div>
                      <div className="meta-item">
                        <Clock size={16} />
                        <span>Created {formatDate(form.createdAt)}</span>
                      </div>
                    </div>

                    <div className="item-actions">
                      <Link
                        to={`/form/${form.id}/results`}
                        className="action-btn"
                        title="View Results"
                      >
                        <Eye size={16} />
                      </Link>
                      <button
                        onClick={() => copyToClipboard(`${window.location.origin}/form/${form.id}`)}
                        className="action-btn"
                        title="Copy Link"
                      >
                        <Copy size={16} />
                      </button>
                      <button
                        className="action-btn"
                        title="QR Code"
                      >
                        <QrCode size={16} />
                      </button>
                      <button
                        className="action-btn"
                        title="Settings"
                      >
                        <Settings size={16} />
                      </button>
                      <button
                        className="action-btn danger"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .dashboard {
          padding: 40px 20px;
          min-height: calc(100vh - 80px);
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 40px;
        }

        .dashboard-title {
          font-size: 2rem;
          margin-bottom: 8px;
        }

        .dashboard-subtitle {
          color: var(--text-secondary);
          font-size: 16px;
        }

        .dashboard-actions {
          display: flex;
          gap: 12px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .stat-number {
          font-size: 24px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .stat-label {
          font-size: 12px;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .dashboard-tabs {
          display: flex;
          margin-bottom: 32px;
          border-bottom: 1px solid var(--border);
        }

        .tab-button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          background: none;
          border: none;
          color: var(--text-secondary);
          font-weight: 500;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all 0.3s ease;
        }

        .tab-button:hover {
          color: var(--text-primary);
        }

        .tab-button.active {
          color: var(--accent-primary);
          border-bottom-color: var(--accent-primary);
        }

        .polls-grid,
        .forms-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 24px;
        }

        .item-card {
          padding: 24px;
          transition: all 0.3s ease;
        }

        .item-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
        }

        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        .item-title {
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0;
          line-height: 1.4;
        }

        .item-status {
          font-size: 12px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .item-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-secondary);
          font-size: 14px;
        }

        .item-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        .action-btn {
          width: 32px;
          height: 32px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
        }

        .action-btn:hover {
          background: var(--bg-secondary);
          color: var(--text-primary);
          border-color: var(--accent-primary);
        }

        .action-btn.danger:hover {
          background: var(--error);
          color: white;
          border-color: var(--error);
        }

        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
          color: var(--text-secondary);
        }

        .empty-state svg {
          margin-bottom: 16px;
          opacity: 0.5;
        }

        .empty-state h3 {
          font-size: 20px;
          margin-bottom: 8px;
          color: var(--text-primary);
        }

        .empty-state p {
          margin-bottom: 24px;
        }

        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
            gap: 20px;
          }

          .dashboard-actions {
            width: 100%;
          }

          .dashboard-actions .btn {
            flex: 1;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .polls-grid,
          .forms-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;