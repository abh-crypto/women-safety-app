import React, { useState, useEffect } from 'react';
import { 
  FaComments, 
  FaExclamationTriangle, 
  FaShieldAlt, 
  FaDownload, 
  FaTrash, 
  FaPlay, 
  FaPause, 
  FaCog,
  FaChartLine,
  FaUser,
  FaRobot,
  FaCheck,
  FaTimes,
  FaWarning,
  FaInfo
} from 'react-icons/fa';
import { useAI } from '../contexts/AIContext';
import { useEmergency } from '../contexts/EmergencyContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './AIChatPage.css';

const AIChatPage = () => {
  const { 
    chatHistory, 
    isMonitoring, 
    riskLevel, 
    detectedThreats,
    startMonitoring, 
    stopMonitoring, 
    monitorMessage,
    updateAISettings,
    testAIMonitoring,
    clearChatHistory,
    getAIStats,
    exportChatData,
    getSafetyRecommendations
  } = useAI();
  
  const { triggerSOS } = useEmergency();
  
  const [newMessage, setNewMessage] = useState('');
  const [aiStats, setAiStats] = useState({
    totalMessages: 0,
    threatsDetected: 0,
    highRiskMessages: 0,
    monitoringTime: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [safetyRecommendations, setSafetyRecommendations] = useState([]);

  useEffect(() => {
    loadAIStats();
    loadSafetyRecommendations();
  }, []);

  const loadAIStats = async () => {
    try {
      const stats = await getAIStats();
      setAiStats(stats);
    } catch (error) {
      console.error('Error loading AI stats:', error);
    }
  };

  const loadSafetyRecommendations = async () => {
    try {
      const recommendations = await getSafetyRecommendations();
      setSafetyRecommendations(recommendations);
    } catch (error) {
      console.error('Error loading safety recommendations:', error);
    }
  };

  const handleToggleMonitoring = () => {
    if (isMonitoring) {
      stopMonitoring();
    } else {
      startMonitoring();
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    
    setIsLoading(true);
    try {
      await monitorMessage(newMessage);
      setNewMessage('');
    } catch (error) {
      console.error('Error monitoring message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestAI = async () => {
    setIsLoading(true);
    try {
      await testAIMonitoring();
    } catch (error) {
      console.error('Error testing AI monitoring:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    setIsLoading(true);
    try {
      await clearChatHistory();
    } catch (error) {
      console.error('Error clearing chat history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportData = async () => {
    setIsLoading(true);
    try {
      await exportChatData();
    } catch (error) {
      console.error('Error exporting chat data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleHighRiskAlert = async () => {
    setIsLoading(true);
    try {
      await triggerSOS();
    } catch (error) {
      console.error('Error triggering SOS for high risk:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'high':
        return 'danger';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'secondary';
    }
  };

  const getRiskIcon = (level) => {
    switch (level) {
      case 'high':
        return <FaExclamationTriangle />;
      case 'medium':
        return <FaExclamationTriangle />;
      case 'low':
        return <FaCheck />;
      default:
        return <FaInfo />;
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="ai-chat-container">
      {/* Header */}
      <div className="ai-chat-header">
        <div className="header-content">
          <h1>AI Chat Monitor</h1>
          <p>Intelligent threat detection and message analysis</p>
        </div>
        <div className="header-actions">
          <button 
            className={`btn ${isMonitoring ? 'btn-danger' : 'btn-primary'}`}
            onClick={handleToggleMonitoring}
            disabled={isLoading}
          >
            {isLoading ? (
              <LoadingSpinner size="small" color="white" />
            ) : isMonitoring ? (
              <>
                <FaPause /> Stop Monitoring
              </>
            ) : (
              <>
                <FaPlay /> Start Monitoring
              </>
            )}
          </button>
        </div>
      </div>

      {/* Risk Level Alert */}
      {riskLevel === 'high' && (
        <div className="risk-alert high">
          <FaExclamationTriangle />
          <div className="alert-content">
            <h3>High Risk Detected!</h3>
            <p>AI has detected potentially threatening content. Consider taking action.</p>
          </div>
          <button 
            className="btn btn-danger"
            onClick={handleHighRiskAlert}
            disabled={isLoading}
          >
            <FaExclamationTriangle /> Trigger SOS
          </button>
        </div>
      )}

      {/* AI Stats */}
      <div className="stats-section">
        <h2>AI Monitoring Statistics</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <FaComments className="stat-icon" />
            <div className="stat-content">
              <h3>{aiStats.totalMessages}</h3>
              <p>Total Messages</p>
            </div>
          </div>

          <div className="stat-card">
            <FaExclamationTriangle className="stat-icon" />
            <div className="stat-content">
              <h3>{aiStats.threatsDetected}</h3>
              <p>Threats Detected</p>
            </div>
          </div>

          <div className="stat-card">
            <FaExclamationTriangle className="stat-icon" />
            <div className="stat-content">
              <h3>{aiStats.highRiskMessages}</h3>
              <p>High Risk Messages</p>
            </div>
          </div>

          <div className="stat-card">
            <FaChartLine className="stat-icon" />
            <div className="stat-content">
              <h3>{formatTime(aiStats.monitoringTime)}</h3>
              <p>Monitoring Time</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="chat-section">
        <div className="section-header">
          <h2>Message Analysis</h2>
          <div className="chat-controls">
            <button 
              className="btn btn-outline"
              onClick={handleTestAI}
              disabled={isLoading}
            >
              <FaPlay /> Test AI
            </button>
            <button 
              className="btn btn-outline"
              onClick={handleClearHistory}
              disabled={isLoading || chatHistory.length === 0}
            >
              <FaTrash /> Clear History
            </button>
            <button 
              className="btn btn-outline"
              onClick={handleExportData}
              disabled={isLoading}
            >
              <FaDownload /> Export Data
            </button>
          </div>
        </div>

        <div className="chat-interface">
          <div className="message-input">
            <div className="input-group">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="form-input"
                placeholder="Type a message to analyze..."
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                disabled={isLoading}
              />
              <button 
                className="btn btn-primary"
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || isLoading}
              >
                <FaComments />
              </button>
            </div>
          </div>

          <div className="chat-history">
            {chatHistory.length > 0 ? (
              chatHistory.map((message, index) => (
                <div key={index} className={`message-item ${message.riskLevel}`}>
                  <div className="message-header">
                    <div className="message-sender">
                      {message.isUser ? <FaUser /> : <FaRobot />}
                      <span>{message.isUser ? 'You' : 'AI Analysis'}</span>
                    </div>
                    <div className="message-meta">
                      <span className={`risk-badge ${message.riskLevel}`}>
                        {getRiskIcon(message.riskLevel)}
                        {message.riskLevel.toUpperCase()}
                      </span>
                      <span className="message-time">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                  <div className="message-content">
                    <p className="message-text">{message.text}</p>
                    {message.analysis && (
                      <div className="message-analysis">
                        <h4>AI Analysis:</h4>
                        <p>{message.analysis}</p>
                        {message.threats && message.threats.length > 0 && (
                          <div className="threats-detected">
                            <h5>Threats Detected:</h5>
                            <ul>
                              {message.threats.map((threat, idx) => (
                                <li key={idx}>{threat}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="no-messages">
                <FaComments />
                <p>No messages analyzed yet</p>
                <p>Start monitoring to analyze incoming messages</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detected Threats */}
      <div className="threats-section">
        <h2>Detected Threats</h2>
        <div className="threats-content">
          {detectedThreats.length > 0 ? (
            <div className="threats-list">
              {detectedThreats.map((threat, index) => (
                <div key={index} className="threat-item">
                  <div className="threat-icon">
                    <FaExclamationTriangle />
                  </div>
                  <div className="threat-content">
                    <h3>{threat.type}</h3>
                    <p>{threat.description}</p>
                    <span className={`threat-severity ${threat.severity}`}>
                      {threat.severity.toUpperCase()}
                    </span>
                  </div>
                  <div className="threat-actions">
                    <button className="btn btn-sm btn-outline">
                      <FaInfo /> Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-threats">
              <FaShieldAlt />
              <p>No threats detected</p>
            </div>
          )}
        </div>
      </div>

      {/* Safety Recommendations */}
      <div className="recommendations-section">
        <h2>Safety Recommendations</h2>
        <div className="recommendations-content">
          {safetyRecommendations.length > 0 ? (
            <div className="recommendations-list">
              {safetyRecommendations.map((rec, index) => (
                <div key={index} className="recommendation-item">
                  <div className="recommendation-icon">
                    <FaShieldAlt />
                  </div>
                  <div className="recommendation-content">
                    <h3>{rec.title}</h3>
                    <p>{rec.description}</p>
                    <span className="recommendation-category">{rec.category}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-recommendations">
              <FaShieldAlt />
              <p>No safety recommendations available</p>
            </div>
          )}
        </div>
      </div>

      {/* AI Settings */}
      <div className="settings-section">
        <div className="section-header">
          <h2>AI Settings</h2>
          <button 
            className="btn btn-outline"
            onClick={() => setShowSettings(!showSettings)}
          >
            <FaCog /> {showSettings ? 'Hide' : 'Show'} Settings
          </button>
        </div>

        {showSettings && (
          <div className="settings-content">
            <div className="settings-grid">
              <div className="setting-card">
                <div className="setting-header">
                  <FaShieldAlt />
                  <h3>Threat Detection</h3>
                </div>
                <div className="setting-content">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      defaultChecked={true}
                    />
                    <span>Enable automatic threat detection</span>
                  </label>
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      defaultChecked={true}
                    />
                    <span>Send alerts for high-risk messages</span>
                  </label>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-header">
                  <FaCog />
                  <h3>Sensitivity Level</h3>
                </div>
                <div className="setting-content">
                  <select className="form-input">
                    <option value="low">Low Sensitivity</option>
                    <option value="medium" selected>Medium Sensitivity</option>
                    <option value="high">High Sensitivity</option>
                  </select>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-header">
                  <FaChartLine />
                  <h3>Analysis Features</h3>
                </div>
                <div className="setting-content">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      defaultChecked={true}
                    />
                    <span>Sentiment analysis</span>
                  </label>
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      defaultChecked={true}
                    />
                    <span>Keyword detection</span>
                  </label>
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      defaultChecked={true}
                    />
                    <span>Pattern recognition</span>
                  </label>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-header">
                  <FaExclamationTriangle />
                  <h3>Emergency Actions</h3>
                </div>
                <div className="setting-content">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      defaultChecked={true}
                    />
                    <span>Auto-trigger SOS for high threats</span>
                  </label>
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      defaultChecked={true}
                    />
                    <span>Notify emergency contacts</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIChatPage; 