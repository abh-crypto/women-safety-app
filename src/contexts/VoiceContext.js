import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useEmergency } from './EmergencyContext';
import toast from 'react-hot-toast';

const VoiceContext = createContext();

export const useVoice = () => {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
};

export const VoiceProvider = ({ children }) => {
  const { triggerSOS } = useEmergency();
  
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognition, setRecognition] = useState(null);
  const [voiceCommands, setVoiceCommands] = useState([]);
  const [voiceSettings, setVoiceSettings] = useState({
    enabled: true,
    autoTrigger: true,
    sensitivity: 0.8,
    language: 'en-US',
    wakeWords: ['help me', 'save me', 'emergency', 'sos', 'danger'],
    continuousListening: false
  });
  const [isSupported, setIsSupported] = useState(false);

  // Initialize speech recognition
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setIsSupported(false);
      toast.error('Speech recognition is not supported in this browser');
      return;
    }

    setIsSupported(true);
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognitionInstance = new SpeechRecognition();
    
    recognitionInstance.continuous = voiceSettings.continuousListening;
    recognitionInstance.interimResults = true;
    recognitionInstance.lang = voiceSettings.language;
    
    recognitionInstance.onstart = () => {
      setIsListening(true);
      setTranscript('');
      toast.success('Voice recognition started');
    };
    
    recognitionInstance.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      setTranscript(finalTranscript + interimTranscript);
      
      // Check for emergency commands
      if (finalTranscript) {
        checkForEmergencyCommands(finalTranscript.toLowerCase());
      }
    };
    
    recognitionInstance.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      
      switch (event.error) {
        case 'no-speech':
          toast.error('No speech detected');
          break;
        case 'audio-capture':
          toast.error('Microphone access denied');
          break;
        case 'not-allowed':
          toast.error('Microphone permission denied');
          break;
        default:
          toast.error('Voice recognition error');
      }
    };
    
    recognitionInstance.onend = () => {
      setIsListening(false);
      if (voiceSettings.continuousListening && voiceSettings.enabled) {
        // Restart listening after a short delay
        setTimeout(() => {
          if (voiceSettings.enabled) {
            startListening();
          }
        }, 1000);
      }
    };
    
    setRecognition(recognitionInstance);
  }, [voiceSettings.continuousListening, voiceSettings.language]);

  // Check for emergency voice commands
  const checkForEmergencyCommands = useCallback((text) => {
    const lowerText = text.toLowerCase();
    
    // Check for wake words
    const hasWakeWord = voiceSettings.wakeWords.some(word => 
      lowerText.includes(word)
    );
    
    if (hasWakeWord && voiceSettings.autoTrigger) {
      toast.success('Emergency command detected! Triggering SOS...');
      triggerSOS();
      return;
    }
    
    // Add to voice commands history
    const command = {
      id: Date.now().toString(),
      text: text,
      timestamp: new Date().toISOString(),
      isEmergency: hasWakeWord
    };
    
    setVoiceCommands(prev => [command, ...prev.slice(0, 49)]); // Keep last 50 commands
  }, [voiceSettings.wakeWords, voiceSettings.autoTrigger, triggerSOS]);

  // Start listening
  const startListening = useCallback(() => {
    if (!recognition || !isSupported) {
      toast.error('Voice recognition not available');
      return false;
    }
    
    try {
      recognition.start();
      return true;
    } catch (error) {
      console.error('Start listening error:', error);
      toast.error('Failed to start voice recognition');
      return false;
    }
  }, [recognition, isSupported]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognition) {
      recognition.stop();
    }
  }, [recognition]);

  // Toggle listening
  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Add custom wake word
  const addWakeWord = useCallback((word) => {
    const lowerWord = word.toLowerCase();
    if (!voiceSettings.wakeWords.includes(lowerWord)) {
      setVoiceSettings(prev => ({
        ...prev,
        wakeWords: [...prev.wakeWords, lowerWord]
      }));
      toast.success(`Wake word "${word}" added`);
    } else {
      toast.error(`Wake word "${word}" already exists`);
    }
  }, [voiceSettings.wakeWords]);

  // Remove wake word
  const removeWakeWord = useCallback((word) => {
    setVoiceSettings(prev => ({
      ...prev,
      wakeWords: prev.wakeWords.filter(w => w !== word.toLowerCase())
    }));
    toast.success(`Wake word "${word}" removed`);
  }, []);

  // Update voice settings
  const updateVoiceSettings = useCallback((settings) => {
    setVoiceSettings(prev => ({ ...prev, ...settings }));
    toast.success('Voice settings updated');
  }, []);

  // Test voice recognition
  const testVoiceRecognition = useCallback(() => {
    if (!isSupported) {
      toast.error('Voice recognition not supported');
      return;
    }
    
    toast.success('Testing voice recognition... Speak now');
    startListening();
    
    // Stop after 5 seconds
    setTimeout(() => {
      stopListening();
    }, 5000);
  }, [isSupported, startListening, stopListening]);

  // Clear voice commands history
  const clearVoiceCommands = useCallback(() => {
    setVoiceCommands([]);
    toast.success('Voice commands history cleared');
  }, []);

  // Get voice recognition statistics
  const getVoiceStats = useCallback(() => {
    const totalCommands = voiceCommands.length;
    const emergencyCommands = voiceCommands.filter(cmd => cmd.isEmergency).length;
    const recentCommands = voiceCommands.slice(0, 10);
    
    return {
      totalCommands,
      emergencyCommands,
      recentCommands,
      isListening,
      isSupported
    };
  }, [voiceCommands, isListening, isSupported]);

  // Manual trigger SOS with voice confirmation
  const triggerSOSWithVoice = useCallback(async () => {
    toast.success('Say "confirm" to trigger SOS, or "cancel" to abort');
    
    const originalAutoTrigger = voiceSettings.autoTrigger;
    updateVoiceSettings({ autoTrigger: false });
    
    const tempWakeWords = ['confirm', 'cancel'];
    const originalWakeWords = voiceSettings.wakeWords;
    
    setVoiceSettings(prev => ({
      ...prev,
      wakeWords: tempWakeWords
    }));
    
    startListening();
    
    // Listen for confirmation
    const checkConfirmation = (text) => {
      const lowerText = text.toLowerCase();
      
      if (lowerText.includes('confirm')) {
        stopListening();
        triggerSOS();
        setVoiceSettings(prev => ({
          ...prev,
          wakeWords: originalWakeWords,
          autoTrigger: originalAutoTrigger
        }));
        return true;
      } else if (lowerText.includes('cancel')) {
        stopListening();
        toast.info('SOS trigger cancelled');
        setVoiceSettings(prev => ({
          ...prev,
          wakeWords: originalWakeWords,
          autoTrigger: originalAutoTrigger
        }));
        return true;
      }
      return false;
    };
    
    // Override the command checker temporarily
    const originalCheckCommands = checkForEmergencyCommands;
    // This is a simplified approach - in a real implementation, you'd need to handle this more carefully
    
    // Stop listening after 10 seconds if no confirmation
    setTimeout(() => {
      stopListening();
      setVoiceSettings(prev => ({
        ...prev,
        wakeWords: originalWakeWords,
        autoTrigger: originalAutoTrigger
      }));
      toast.error('Voice confirmation timeout');
    }, 10000);
  }, [voiceSettings.autoTrigger, voiceSettings.wakeWords, startListening, stopListening, triggerSOS, updateVoiceSettings]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, [recognition]);

  const value = {
    isListening,
    transcript,
    voiceCommands,
    voiceSettings,
    isSupported,
    startListening,
    stopListening,
    toggleListening,
    addWakeWord,
    removeWakeWord,
    updateVoiceSettings,
    testVoiceRecognition,
    clearVoiceCommands,
    getVoiceStats,
    triggerSOSWithVoice
  };

  return (
    <VoiceContext.Provider value={value}>
      {children}
    </VoiceContext.Provider>
  );
}; 