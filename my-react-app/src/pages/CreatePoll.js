// src/pages/CreatePoll.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { generatePollSuggestions } from '../services/aiService';
import { Plus, Minus, Settings, Clock, Users, Eye, Lock, Sparkles, Copy } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const CreatePoll = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const [pollData, setPollData] = useState({
    title: '',
    description: '',
    options: ['', ''],
    settings: {
      allowMultipleVotes: false,
      allowRevote: false,
      anonymous: true,
      showResults: 'after_vote', // 'after_vote', 'after_deadline', 'never'
      showVoterIdentity: false,
      isPublic: true,
      deadline: '',
      showWinner: true,
      showTopThree: false,
      allowedDomains: '',
      inviteOnly: false,
      requireAuth: true
    }
  });

  const [aiSuggestions, setAiSuggestions] = useState([]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPollData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSettingChange = (setting, value) => {
    setPollData(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        [setting]: value
      }
    }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...pollData.options];
    newOptions[index] = value;
    setPollData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const addOption = () => {
    if (pollData.options.length < 10) {
      setPollData(prev => ({
        ...prev,
        options: [...prev.options, '']
      }));
    }
  };

  const removeOption = (index) => {
    if (pollData.options.length > 2) {
      const newOptions = pollData.options.filter((_, i) => i !== index);
      setPollData(prev => ({
        ...prev,
        options: newOptions
      }));
    }
  };

  const generateAISuggestions = async () => {
    if (!pollData.title.trim()) {
      toast.error('Please enter a poll title first');
      return;
    }

    setAiSuggesting(true);
    try {
      const suggestions = await generatePollSuggestions(pollData.title);
      setAiSuggestions(suggestions);
      toast.success('AI suggestions generated!');
    } catch (error) {
      toast.error('Failed to generate suggestions');
    } finally {
      setAiSuggesting(false);
    }
  };

  const applySuggestion = (suggestion) => {
    setPollData(prev => ({
      ...prev,
      title: suggestion.title,
      options: suggestion.options
    }));
    setAiSuggestions([]);
    toast.success('Suggestion applied!');
  };

  const validateForm = () => {
    if (!pollData.title.trim()) {
      toast.error('Please enter a poll title');
      return false;
    }

    const validOptions = pollData.options.filter(opt => opt.trim());
    if (validOptions.length < 2) {
      toast.error('Please provide at least 2 options');
      return false;
    }

    if (pollData.settings.deadline) {
      const deadline = new Date(pollData.settings.deadline);
      if (deadline <= new Date()) {
        toast.error('Deadline must be in the future');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const validOptions = pollData.options.filter(opt => opt.trim());
      
      const pollPayload = {
        ...pollData,
        options: validOptions,
        settings: {
          ...pollData.settings,
          deadline: pollData.settings.deadline ? new Date(pollData.settings.deadline) : null
        }
      };
      const response = await axios.post('http://localhost:5000/api/poll/create', {
        ...pollPayload,
        creatorId: currentUser?.uid
      });
      const createdPoll = response.data;
      toast.success('Poll created successfully!');
      navigate(`/poll/${createdPoll._id}`);
    } catch (error) {
      console.error('Error creating poll:', error);
      toast.error('Failed to create poll');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-poll-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title gaming-title">Create New Poll</h1>
          <p className="page-subtitle">Build an engaging poll with AI assistance</p>
        </div>

        <div className="create-form-container">
          <form onSubmit={handleSubmit} className="create-form">
            {/* Basic Information */}
            <div className="form-section card">
              <div className="section-header">
                <h3 className="section-title">Basic Information</h3>
                <button
                  type="button"
                  onClick={generateAISuggestions}
                  className="btn btn-secondary ai-btn"
                  disabled={aiSuggesting}
                >
                  <Sparkles size={16} />
                  {aiSuggesting ? 'Generating...' : 'AI Suggest'}
                </button>
              </div>

              <div className="form-group">
                <label className="form-label">Poll Title *</label>
                <input
                  type="text"
                  name="title"
                  className="form-input"
                  placeholder="What's your poll about?"
                  value={pollData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <textarea
                  name="description"
                  className="form-input form-textarea"
                  placeholder="Provide more context about your poll..."
                  value={pollData.description}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>
            </div>

            {/* AI Suggestions */}
            {aiSuggestions.length > 0 && (
              <div className="ai-suggestions card">
                <h4 className="suggestions-title">
                  <Sparkles size={18} />
                  AI Suggestions
                </h4>
                <div className="suggestions-grid">
                  {aiSuggestions.map((suggestion, index) => (
                    <div key={index} className="suggestion-card">
                      <h5 className="suggestion-title">{suggestion.title}</h5>
                      <div className="suggestion-options">
                        {suggestion.options.map((option, optIndex) => (
                          <span key={optIndex} className="suggestion-option">
                            {option}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => applySuggestion(suggestion)}
                        className="btn btn-primary btn-sm"
                      >
                        Use This
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Poll Options */}
            <div className="form-section card">
              <div className="section-header">
                <h3 className="section-title">Poll Options</h3>
                <span className="option-count">{pollData.options.length}/10</span>
              </div>

              <div className="options-container">
                {pollData.options.map((option, index) => (
                  <div key={index} className="option-input-group">
                    <input
                      type="text"
                      className="form-input"
                      placeholder={`Option ${index + 1}`}
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                    />
                    {pollData.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        className="remove-option-btn"
                      >
                        <Minus size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {pollData.options.length < 10 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="btn btn-secondary add-option-btn"
                >
                  <Plus size={16} />
                  Add Option
                </button>
              )}
            </div>

            {/* Advanced Settings */}
            <div className="form-section card">
              <div className="section-header">
                <h3 className="section-title">
                  <Settings size={18} />
                  Advanced Settings
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="toggle-btn"
                >
                  {showAdvanced ? 'Hide' : 'Show'}
                </button>
              </div>

              {showAdvanced && (
                <div className="settings-grid">
                  {/* Voting Settings */}
                  <div className="settings-group">
                    <h4 className="settings-group-title">
                      <Users size={16} />
                      Voting Settings
                    </h4>
                    
                    <div className="setting-item">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={pollData.settings.allowMultipleVotes}
                          onChange={(e) => handleSettingChange('allowMultipleVotes', e.target.checked)}
                        />
                        <span className="checkbox-custom"></span>
                        Allow multiple votes per option
                      </label>
                    </div>

                    <div className="setting-item">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={pollData.settings.allowRevote}
                          onChange={(e) => handleSettingChange('allowRevote', e.target.checked)}
                        />
                        <span className="checkbox-custom"></span>
                        Allow users to change their vote
                      </label>
                    </div>

                    <div className="setting-item">
                      <label className="form-label">Deadline (Optional)</label>
                      <input
                        type="datetime-local"
                        className="form-input"
                        value={pollData.settings.deadline}
                        onChange={(e) => handleSettingChange('deadline', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Privacy Settings */}
                  <div className="settings-group">
                    <h4 className="settings-group-title">
                      <Lock size={16} />
                      Privacy Settings
                    </h4>
                    
                    <div className="setting-item">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={pollData.settings.anonymous}
                          onChange={(e) => handleSettingChange('anonymous', e.target.checked)}
                        />
                        <span className="checkbox-custom"></span>
                        Anonymous voting
                      </label>
                    </div>

                    <div className="setting-item">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={pollData.settings.showVoterIdentity}
                          onChange={(e) => handleSettingChange('showVoterIdentity', e.target.checked)}
                          disabled={pollData.settings.anonymous}
                        />
                        <span className="checkbox-custom"></span>
                        Show voter identity to creator
                      </label>
                    </div>

                    <div className="setting-item">
                      <label className="form-label">Show Results</label>
                      <select
                        className="form-input"
                        value={pollData.settings.showResults}
                        onChange={(e) => handleSettingChange('showResults', e.target.value)}
                      >
                        <option value="after_vote">After voting</option>
                        <option value="after_deadline">After deadline</option>
                        <option value="never">Never (Creator only)</option>
                      </select>
                    </div>
                  </div>

                  {/* Display Settings */}
                  <div className="settings-group">
                    <h4 className="settings-group-title">
                      <Eye size={16} />
                      Display Settings
                    </h4>
                    
                    <div className="setting-item">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={pollData.settings.showWinner}
                          onChange={(e) => handleSettingChange('showWinner', e.target.checked)}
                        />
                        <span className="checkbox-custom"></span>
                        Highlight winner with animation
                      </label>
                    </div>

                    <div className="setting-item">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={pollData.settings.showTopThree}
                          onChange={(e) => handleSettingChange('showTopThree', e.target.checked)}
                        />
                        <span className="checkbox-custom"></span>
                        Show top 3 positions
                      </label>
                    </div>
                  </div>

                  {/* Access Settings */}
                  <div className="settings-group">
                    <h4 className="settings-group-title">
                      <Users size={16} />
                      Access Control
                    </h4>
                    
                    <div className="setting-item">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={pollData.settings.isPublic}
                          onChange={(e) => handleSettingChange('isPublic', e.target.checked)}
                        />
                        <span className="checkbox-custom"></span>
                        Public poll (anyone can vote)
                      </label>
                    </div>

                    <div className="setting-item">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={pollData.settings.requireAuth}
                          onChange={(e) => handleSettingChange('requireAuth', e.target.checked)}
                        />
                        <span className="checkbox-custom"></span>
                        Require user authentication
                      </label>
                    </div>

                    {!pollData.settings.isPublic && (
                      <div className="setting-item">
                        <label className="form-label">Allowed Email Domains</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="example.com, company.org"
                          value={pollData.settings.allowedDomains}
                          onChange={(e) => handleSettingChange('allowedDomains', e.target.value)}
                        />
                        <small className="form-help">Comma-separated list of allowed domains</small>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary btn-large"
                disabled={loading}
              >
                {loading ? <LoadingSpinner size="small" /> : 'Create Poll'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        .create-poll-page {
          padding: 40px 20px;
          min-height: calc(100vh - 80px);
        }

        .container {
          max-width: 800px;
          margin: 0 auto;
        }

        .page-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .page-title {
          font-size: 2.5rem;
          margin-bottom: 8px;
        }

        .page-subtitle {
          color: var(--text-secondary);
          font-size: 16px;
        }

        .create-form-container {
          width: 100%;
        }

        .create-form {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .form-section {
          padding: 24px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .section-title {
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0;
        }

        .ai-btn {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .option-count {
          font-size: 14px;
          color: var(--text-secondary);
          background: var(--bg-tertiary);
          padding: 4px 8px;
          border-radius: 6px;
        }

        .options-container {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 16px;
        }

        .option-input-group {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .option-input-group .form-input {
          flex: 1;
        }

        .remove-option-btn {
          width: 40px;
          height: 40px;
          background: var(--error);
          border: none;
          border-radius: 6px;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .remove-option-btn:hover {
          background: #dc2626;
        }

        .add-option-btn {
          align-self: flex-start;
        }

        .toggle-btn {
          background: none;
          border: 1px solid var(--border);
          color: var(--text-secondary);
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .toggle-btn:hover {
          color: var(--text-primary);
          border-color: var(--accent-primary);
        }

        .settings-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
          margin-top: 20px;
        }

        .settings-group {
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 16px;
        }

        .settings-group-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 16px;
        }

        .setting-item {
          margin-bottom: 16px;
        }

        .setting-item:last-child {
          margin-bottom: 0;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          font-size: 14px;
          color: var(--text-primary);
        }

        .checkbox-label input[type="checkbox"] {
          display: none;
        }

        .checkbox-custom {
          width: 18px;
          height: 18px;
          background: var(--bg-secondary);
          border: 2px solid var(--border);
          border-radius: 4px;
          position: relative;
          transition: all 0.3s ease;
        }

        .checkbox-label input[type="checkbox"]:checked + .checkbox-custom {
          background: var(--accent-primary);
          border-color: var(--accent-primary);
        }

        .checkbox-label input[type="checkbox"]:checked + .checkbox-custom::after {
          content: '✓';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: white;
          font-size: 12px;
          font-weight: bold;
        }

        .checkbox-label input[type="checkbox"]:disabled + .checkbox-custom {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .form-help {
          display: block;
          margin-top: 4px;
          font-size: 12px;
          color: var(--text-secondary);
        }

        .ai-suggestions {
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
          border: 1px solid rgba(99, 102, 241, 0.3);
        }

        .suggestions-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 16px;
        }

        .suggestions-grid {
          display: grid;
          gap: 16px;
        }

        .suggestion-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 16px;
        }

        .suggestion-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .suggestion-options {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 12px;
        }

        .suggestion-option {
          background: var(--bg-tertiary);
          color: var(--text-secondary);
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
        }

        .btn-sm {
          padding: 6px 12px;
          font-size: 12px;
        }

        .form-actions {
          display: flex;
          justify-content: center;
          padding-top: 20px;
        }

        .btn-large {
          padding: 16px 48px;
          font-size: 16px;
          font-weight: 600;
        }

        @media (max-width: 768px) {
          .settings-grid {
            grid-template-columns: 1fr;
          }

          .section-header {
            flex-direction: column;
            gap: 12px;
          }

          .option-input-group {
            flex-direction: column;
          }

          .remove-option-btn {
            align-self: flex-end;
          }
        }
      `}</style>
    </div>
  );
};

export default CreatePoll;