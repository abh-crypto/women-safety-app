import React, { useState, useEffect } from 'react';
import { 
  FaMicrophone, 
  FaMicrophoneSlash, 
  FaVolumeUp, 
  FaVolumeMute,
  FaCog,
  FaHistory,
  FaTrash,
  FaPlus,
  FaExclamationTriangle,
  FaCheck,
  FaTimes,
  FaPlay,
  FaPause,
  FaStop,
  FaDownload,
  FaUpload
} from 'react-icons/fa';
import { useVoice } from '../contexts/VoiceContext';
import { useEmergency } from '../contexts/EmergencyContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './VoicePage.css';

const VoicePage = () => {
  const { 
    isListening, 
    transcript, 
    voiceCommands, 
    voiceSettings,
    startListening, 
    stopListening, 
    addWakeWord,
    removeWakeWord,
    updateVoiceSettings,
    testVoiceRecognition,
    clearVoiceCommands,
    getVoiceStats
  } = useVoice();
  
  const { triggerSOS } = useEmergency();
  
  const [newWakeWord, setNewWakeWord] = useState('');
  const [voiceStats, setVoiceStats] = useState({
    totalCommands: 0,
    successfulCommands: 0,
    emergencyTriggers: 0,
    listeningTime: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [recordingAudio, setRecordingAudio] = useState(null);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    loadVoiceStats();
  }, []);

  const loadVoiceStats = async () => {
    try {
      const stats = await getVoiceStats();
      setVoiceStats(stats);
    } catch (error) {
      console.error('Error loading voice stats:', error);
    }
  };

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleAddWakeWord = async () => {
    if (!newWakeWord.trim()) return;
    
    setIsLoading(true);
    try {
      await addWakeWord(newWakeWord.trim().toLowerCase());
      setNewWakeWord('');
    } catch (error) {
      console.error('Error adding wake word:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveWakeWord = async (word) => {
    setIsLoading(true);
    try {
      await removeWakeWord(word);
    } catch (error) {
      console.error('Error removing wake word:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestVoiceRecognition = async () => {
    setIsLoading(true);
    try {
      await testVoiceRecognition();
    } catch (error) {
      console.error('Error testing voice recognition:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCommands = async () => {
    setIsLoading(true);
    try {
      await clearVoiceCommands();
    } catch (error) {
      console.error('Error clearing voice commands:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceTriggerSOS = async () => {
    setIsLoading(true);
    try {
      await triggerSOS();
    } catch (error) {
      console.error('Error triggering SOS via voice:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const startAudioRecording = () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
          const mediaRecorder = new MediaRecorder(stream);
          const audioChunks = [];

          mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
          };

          mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
            const audioUrl = URL.createObjectURL(audioBlob);
            setRecordingAudio(audioUrl);
            stream.getTracks().forEach(track => track.stop());
          };

          mediaRecorder.start();
          setIsRecording(true);
          setRecordingAudio(null);

          // Stop recording after 10 seconds
          setTimeout(() => {
            if (mediaRecorder.state === 'recording') {
              mediaRecorder.stop();
              setIsRecording(false);
            }
          }, 10000);
        })
        .catch(error => {
          console.error('Error accessing microphone:', error);
        });
    }
  };

  const stopAudioRecording = () => {
    setIsRecording(false);
  };

  const downloadRecording = () => {
    if (recordingAudio) {
      const a = document.createElement('a');
      a.href = recordingAudio;
      a.download = `voice-recording-${new Date().toISOString().split('T')[0]}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="voice-container">
      {/* Header */}
      <div className="voice-header">
        <div className="header-content">
          <h1>Voice Commands</h1>
          <p>Hands-free emergency activation and voice recognition</p>
        </div>
        <div className="header-actions">
          <button 
            className={`btn ${isListening ? 'btn-danger' : 'btn-primary'}`}
            onClick={handleToggleListening}
            disabled={isLoading}
          >
            {isLoading ? (
              <LoadingSpinner size="small" color="white" />
            ) : isListening ? (
              <>
                <FaMicrophoneSlash /> Stop Listening
              </>
            ) : (
              <>
                <FaMicrophone /> Start Listening
              </>
            )}
          </button>
        </div>
      </div>

      {/* Voice Status */}
      <div className="voice-status-section">
        <h2>Voice Recognition Status</h2>
        <div className="status-grid">
          <div className="status-card">
            <div className="status-header">
              <FaMicrophone />
              <h3>Listening Status</h3>
            </div>
            <div className="status-content">
              <span className={`status-badge ${isListening ? 'active' : 'inactive'}`}>
                {isListening ? 'Listening' : 'Not listening'}
              </span>
              {isListening && (
                <div className="listening-indicator">
                  <div className="pulse-dot"></div>
                  <p>Listening for voice commands...</p>
                </div>
              )}
            </div>
          </div>

          <div className="status-card">
            <div className="status-header">
              <FaVolumeUp />
              <h3>Current Transcript</h3>
            </div>
            <div className="status-content">
              {transcript ? (
                <p className="transcript-text">"{transcript}"</p>
              ) : (
                <p className="no-transcript">No speech detected</p>
              )}
            </div>
          </div>

          <div className="status-card">
            <div className="status-header">
              <FaExclamationTriangle />
              <h3>Emergency Trigger</h3>
            </div>
            <div className="status-content">
              <button 
                className="btn btn-danger"
                onClick={handleVoiceTriggerSOS}
                disabled={isLoading}
              >
                <FaExclamationTriangle /> Trigger SOS
              </button>
              <p className="trigger-info">Voice-activated emergency alert</p>
            </div>
          </div>
        </div>
      </div>

      {/* Voice Stats */}
      <div className="stats-section">
        <h2>Voice Recognition Statistics</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <FaMicrophone className="stat-icon" />
            <div className="stat-content">
              <h3>{voiceStats.totalCommands}</h3>
              <p>Total Commands</p>
            </div>
          </div>

          <div className="stat-card">
            <FaCheck className="stat-icon" />
            <div className="stat-content">
              <h3>{voiceStats.successfulCommands}</h3>
              <p>Successful Commands</p>
            </div>
          </div>

          <div className="stat-card">
            <FaExclamationTriangle className="stat-icon" />
            <div className="stat-content">
              <h3>{voiceStats.emergencyTriggers}</h3>
              <p>Emergency Triggers</p>
            </div>
          </div>

          <div className="stat-card">
            <FaPlay className="stat-icon" />
            <div className="stat-content">
              <h3>{formatTime(voiceStats.listeningTime)}</h3>
              <p>Total Listening Time</p>
            </div>
          </div>
        </div>
      </div>

      {/* Wake Words */}
      <div className="wake-words-section">
        <h2>Wake Words</h2>
        <div className="wake-words-content">
          <div className="wake-words-list">
            {voiceSettings.wakeWords.length > 0 ? (
              voiceSettings.wakeWords.map((word, index) => (
                <div key={index} className="wake-word-item">
                  <span className="wake-word">{word}</span>
                  <button 
                    className="btn btn-sm btn-outline"
                    onClick={() => handleRemoveWakeWord(word)}
                    disabled={isLoading}
                  >
                    <FaTrash />
                  </button>
                </div>
              ))
            ) : (
              <div className="no-wake-words">
                <FaMicrophone />
                <p>No wake words configured</p>
              </div>
            )}
          </div>

          <div className="add-wake-word">
            <div className="input-group">
              <input
                type="text"
                value={newWakeWord}
                onChange={(e) => setNewWakeWord(e.target.value)}
                className="form-input"
                placeholder="Enter new wake word"
                onKeyPress={(e) => e.key === 'Enter' && handleAddWakeWord()}
              />
              <button 
                className="btn btn-primary"
                onClick={handleAddWakeWord}
                disabled={!newWakeWord.trim() || isLoading}
              >
                <FaPlus />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Voice Commands History */}
      <div className="commands-section">
        <div className="section-header">
          <h2>Voice Commands History</h2>
          <div className="commands-controls">
            <button 
              className="btn btn-outline"
              onClick={handleTestVoiceRecognition}
              disabled={isLoading}
            >
              <FaPlay /> Test Recognition
            </button>
            <button 
              className="btn btn-outline"
              onClick={handleClearCommands}
              disabled={isLoading || voiceCommands.length === 0}
            >
              <FaTrash /> Clear History
            </button>
          </div>
        </div>

        <div className="commands-list">
          {voiceCommands.length > 0 ? (
            voiceCommands.map((command, index) => (
              <div key={index} className="command-item">
                <div className="command-icon">
                  <FaMicrophone />
                </div>
                <div className="command-content">
                  <p className="command-text">{command.text}</p>
                  <p className="command-time">
                    {new Date(command.timestamp).toLocaleString()}
                  </p>
                  <span className={`command-status ${command.confidence > 0.7 ? 'high' : 'low'}`}>
                    Confidence: {(command.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="command-actions">
                  {command.triggeredEmergency && (
                    <span className="emergency-trigger">
                      <FaExclamationTriangle /> SOS Triggered
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="no-commands">
              <FaMicrophone />
              <p>No voice commands recorded</p>
            </div>
          )}
        </div>
      </div>

      {/* Audio Recording */}
      <div className="recording-section">
        <h2>Audio Recording</h2>
        <div className="recording-content">
          <div className="recording-controls">
            <button 
              className={`btn ${isRecording ? 'btn-danger' : 'btn-primary'}`}
              onClick={isRecording ? stopAudioRecording : startAudioRecording}
              disabled={isLoading}
            >
              {isRecording ? (
                <>
                  <FaStop /> Stop Recording
                </>
              ) : (
                <>
                  <FaPlay /> Start Recording
                </>
              )}
            </button>
            
            {recordingAudio && (
              <button 
                className="btn btn-outline"
                onClick={downloadRecording}
              >
                <FaDownload /> Download Recording
              </button>
            )}
          </div>

          {isRecording && (
            <div className="recording-indicator">
              <div className="recording-dot"></div>
              <p>Recording in progress...</p>
            </div>
          )}

          {recordingAudio && (
            <div className="audio-player">
              <audio controls src={recordingAudio}>
                Your browser does not support the audio element.
              </audio>
            </div>
          )}
        </div>
      </div>

      {/* Voice Settings */}
      <div className="settings-section">
        <div className="section-header">
          <h2>Voice Settings</h2>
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
                  <FaMicrophone />
                  <h3>Recognition Language</h3>
                </div>
                <div className="setting-content">
                  <select 
                    className="form-input"
                    value={voiceSettings.language}
                    onChange={(e) => updateVoiceSettings({ language: e.target.value })}
                  >
                    <option value="en-US">English (US)</option>
                    <option value="en-GB">English (UK)</option>
                    <option value="es-ES">Spanish</option>
                    <option value="fr-FR">French</option>
                    <option value="de-DE">German</option>
                  </select>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-header">
                  <FaVolumeUp />
                  <h3>Voice Sensitivity</h3>
                </div>
                <div className="setting-content">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={voiceSettings.sensitivity}
                    onChange={(e) => updateVoiceSettings({ sensitivity: parseFloat(e.target.value) })}
                    className="form-range"
                  />
                  <p className="range-label">Sensitivity: {voiceSettings.sensitivity}</p>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-header">
                  <FaCog />
                  <h3>Auto Start</h3>
                </div>
                <div className="setting-content">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      checked={voiceSettings.autoStart}
                      onChange={(e) => updateVoiceSettings({ autoStart: e.target.checked })}
                    />
                    <span>Automatically start listening when page loads</span>
                  </label>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-header">
                  <FaExclamationTriangle />
                  <h3>Emergency Triggers</h3>
                </div>
                <div className="setting-content">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      checked={voiceSettings.emergencyEnabled}
                      onChange={(e) => updateVoiceSettings({ emergencyEnabled: e.target.checked })}
                    />
                    <span>Enable voice-activated emergency alerts</span>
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

export default VoicePage; 