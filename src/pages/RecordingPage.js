import React, { useState, useEffect, useRef } from 'react';
import { 
  FaVideo, 
  FaMicrophone, 
  FaPlay, 
  FaPause, 
  FaStop, 
  FaDownload, 
  FaTrash, 
  FaCloud,
  FaHistory,
  FaCog,
  FaExclamationTriangle,
  FaCheck,
  FaTimes,
  FaCamera,
  FaVolumeUp,
  FaVolumeMute
} from 'react-icons/fa';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './RecordingPage.css';

const RecordingPage = () => {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingType, setRecordingType] = useState('video'); // 'video' or 'audio'
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedUrl, setRecordedUrl] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [recordings, setRecordings] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [recordingSettings, setRecordingSettings] = useState({
    quality: 'high',
    duration: 300, // 5 minutes
    autoUpload: true,
    includeAudio: true,
    includeVideo: true
  });

  useEffect(() => {
    let interval;
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, isPaused]);

  const startRecording = async () => {
    try {
      setIsLoading(true);
      
      const constraints = {
        audio: recordingSettings.includeAudio,
        video: recordingType === 'video' && recordingSettings.includeVideo ? {
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } : false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: recordingType === 'video' ? 'video/webm' : 'audio/webm'
      });
      mediaRecorderRef.current = mediaRecorder;

      const chunks = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { 
          type: recordingType === 'video' ? 'video/webm' : 'audio/webm' 
        });
        setRecordedBlob(blob);
        setRecordedUrl(URL.createObjectURL(blob));
        
        // Add to recordings list
        const newRecording = {
          id: Date.now(),
          type: recordingType,
          blob: blob,
          url: URL.createObjectURL(blob),
          timestamp: new Date(),
          duration: recordingTime,
          size: blob.size
        };
        setRecordings(prev => [newRecording, ...prev]);
        
        // Auto upload if enabled
        if (recordingSettings.autoUpload) {
          uploadRecording(newRecording);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);
      
    } catch (error) {
      console.error('Error starting recording:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        setIsPaused(false);
      } else {
        mediaRecorderRef.current.pause();
        setIsPaused(true);
      }
    }
  };

  const uploadRecording = async (recording) => {
    try {
      setIsLoading(true);
      // Mock upload to cloud storage
      console.log('Uploading recording:', recording);
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate upload
      console.log('Recording uploaded successfully');
    } catch (error) {
      console.error('Error uploading recording:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadRecording = (recording) => {
    const a = document.createElement('a');
    a.href = recording.url;
    a.download = `recording-${recording.timestamp.toISOString().split('T')[0]}.${recording.type === 'video' ? 'webm' : 'wav'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const deleteRecording = (recordingId) => {
    setRecordings(prev => prev.filter(rec => rec.id !== recordingId));
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="recording-container">
      {/* Header */}
      <div className="recording-header">
        <div className="header-content">
          <h1>Recording Center</h1>
          <p>Audio and video recording for evidence collection</p>
        </div>
        <div className="header-actions">
          <button 
            className={`btn ${isRecording ? 'btn-danger' : 'btn-primary'}`}
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isLoading}
          >
            {isLoading ? (
              <LoadingSpinner size="small" color="white" />
            ) : isRecording ? (
              <>
                <FaStop /> Stop Recording
              </>
            ) : (
              <>
                <FaPlay /> Start Recording
              </>
            )}
          </button>
        </div>
      </div>

      {/* Recording Type Selection */}
      <div className="recording-type-section">
        <h2>Recording Type</h2>
        <div className="type-selector">
          <button 
            className={`type-btn ${recordingType === 'video' ? 'active' : ''}`}
            onClick={() => setRecordingType('video')}
            disabled={isRecording}
          >
            <FaVideo />
            <span>Video Recording</span>
          </button>
          <button 
            className={`type-btn ${recordingType === 'audio' ? 'active' : ''}`}
            onClick={() => setRecordingType('audio')}
            disabled={isRecording}
          >
            <FaMicrophone />
            <span>Audio Recording</span>
          </button>
        </div>
      </div>

      {/* Recording Interface */}
      <div className="recording-interface">
        <div className="preview-section">
          {recordingType === 'video' ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="video-preview"
            />
          ) : (
            <div className="audio-preview">
              <FaMicrophone />
              <p>Audio Recording Preview</p>
            </div>
          )}
        </div>

        <div className="recording-controls">
          <div className="control-buttons">
            <button 
              className={`btn ${isRecording ? 'btn-danger' : 'btn-primary'}`}
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isLoading}
            >
              {isRecording ? <FaStop /> : <FaPlay />}
              {isRecording ? 'Stop' : 'Start'}
            </button>

            {isRecording && (
              <button 
                className="btn btn-outline"
                onClick={pauseRecording}
                disabled={isLoading}
              >
                {isPaused ? <FaPlay /> : <FaPause />}
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            )}
          </div>

          {isRecording && (
            <div className="recording-status">
              <div className="recording-indicator">
                <div className="recording-dot"></div>
                <span>Recording</span>
                {isPaused && <span className="paused-text">(Paused)</span>}
              </div>
              <div className="recording-time">
                {formatTime(recordingTime)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recorded Media Player */}
      {recordedUrl && (
        <div className="media-player-section">
          <h2>Recorded Media</h2>
          <div className="media-player">
            {recordingType === 'video' ? (
              <video
                ref={audioRef}
                src={recordedUrl}
                controls
                className="video-player"
              />
            ) : (
              <audio
                ref={audioRef}
                src={recordedUrl}
                controls
                className="audio-player"
              />
            )}
            <div className="media-actions">
              <button 
                className="btn btn-primary"
                onClick={() => downloadRecording({ url: recordedUrl, type: recordingType })}
              >
                <FaDownload /> Download
              </button>
              <button 
                className="btn btn-outline"
                onClick={() => {
                  setRecordedUrl('');
                  setRecordedBlob(null);
                }}
              >
                <FaTrash /> Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recordings History */}
      <div className="recordings-section">
        <div className="section-header">
          <h2>Recording History</h2>
          <div className="history-controls">
            <button 
              className="btn btn-outline"
              onClick={() => setShowSettings(!showSettings)}
            >
              <FaCog /> Settings
            </button>
          </div>
        </div>

        <div className="recordings-list">
          {recordings.length > 0 ? (
            recordings.map(recording => (
              <div key={recording.id} className="recording-item">
                <div className="recording-icon">
                  {recording.type === 'video' ? <FaVideo /> : <FaMicrophone />}
                </div>
                <div className="recording-info">
                  <h3>{recording.type === 'video' ? 'Video Recording' : 'Audio Recording'}</h3>
                  <p>{recording.timestamp.toLocaleString()}</p>
                  <div className="recording-details">
                    <span>Duration: {formatTime(recording.duration)}</span>
                    <span>Size: {formatFileSize(recording.size)}</span>
                  </div>
                </div>
                <div className="recording-actions">
                  <button 
                    className="btn btn-sm btn-outline"
                    onClick={() => downloadRecording(recording)}
                  >
                    <FaDownload />
                  </button>
                  <button 
                    className="btn btn-sm btn-outline"
                    onClick={() => deleteRecording(recording.id)}
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-recordings">
              <FaHistory />
              <p>No recordings available</p>
            </div>
          )}
        </div>
      </div>

      {/* Settings */}
      {showSettings && (
        <div className="settings-section">
          <h2>Recording Settings</h2>
          <div className="settings-content">
            <div className="settings-grid">
              <div className="setting-card">
                <div className="setting-header">
                  <FaVideo />
                  <h3>Quality Settings</h3>
                </div>
                <div className="setting-content">
                  <select 
                    className="form-input"
                    value={recordingSettings.quality}
                    onChange={(e) => setRecordingSettings(prev => ({
                      ...prev,
                      quality: e.target.value
                    }))}
                  >
                    <option value="low">Low Quality</option>
                    <option value="medium">Medium Quality</option>
                    <option value="high">High Quality</option>
                  </select>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-header">
                  <FaCog />
                  <h3>Recording Options</h3>
                </div>
                <div className="setting-content">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      checked={recordingSettings.includeAudio}
                      onChange={(e) => setRecordingSettings(prev => ({
                        ...prev,
                        includeAudio: e.target.checked
                      }))}
                    />
                    <span>Include Audio</span>
                  </label>
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      checked={recordingSettings.includeVideo}
                      onChange={(e) => setRecordingSettings(prev => ({
                        ...prev,
                        includeVideo: e.target.checked
                      }))}
                    />
                    <span>Include Video</span>
                  </label>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-header">
                  <FaCloud />
                  <h3>Upload Settings</h3>
                </div>
                <div className="setting-content">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      checked={recordingSettings.autoUpload}
                      onChange={(e) => setRecordingSettings(prev => ({
                        ...prev,
                        autoUpload: e.target.checked
                      }))}
                    />
                    <span>Auto-upload to cloud storage</span>
                  </label>
                </div>
              </div>

              <div className="setting-card">
                <div className="setting-header">
                  <FaExclamationTriangle />
                  <h3>Emergency Recording</h3>
                </div>
                <div className="setting-content">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      defaultChecked={true}
                    />
                    <span>Auto-start recording during emergencies</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecordingPage; 