import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useEmergency } from './EmergencyContext';
import toast from 'react-hot-toast';

const AIContext = createContext();

export const useAI = () => {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within an AIProvider');
  }
  return context;
};

export const AIProvider = ({ children }) => {
  const { triggerSOS } = useEmergency();
  
  const [chatHistory, setChatHistory] = useState([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [aiSettings, setAISettings] = useState({
    enabled: true,
    sensitivity: 0.7,
    autoAlert: true,
    language: 'en',
    monitoringTypes: ['harassment', 'threats', 'abuse', 'stalking']
  });
  const [riskLevel, setRiskLevel] = useState('low');
  const [detectedThreats, setDetectedThreats] = useState([]);
  const [aiModel, setAIModel] = useState(null);

  // Initialize AI model (TensorFlow.js)
  useEffect(() => {
    const initializeAI = async () => {
      try {
        // In a real app, you would load a pre-trained model
        // For now, we'll use a simple keyword-based approach
        console.log('AI monitoring initialized');
      } catch (error) {
        console.error('AI initialization error:', error);
        toast.error('Failed to initialize AI monitoring');
      }
    };

    if (aiSettings.enabled) {
      initializeAI();
    }
  }, [aiSettings.enabled]);

  // Analyze text for threats
  const analyzeText = useCallback(async (text) => {
    if (!aiSettings.enabled) return { riskLevel: 'low', threats: [] };

    try {
      // Simple keyword-based threat detection
      // In a real app, this would use a trained NLP model
      const threats = detectThreats(text);
      const riskLevel = calculateRiskLevel(threats);
      
      return { riskLevel, threats };
    } catch (error) {
      console.error('Text analysis error:', error);
      return { riskLevel: 'low', threats: [] };
    }
  }, [aiSettings.enabled]);

  // Detect threats in text
  const detectThreats = useCallback((text) => {
    const lowerText = text.toLowerCase();
    const threats = [];

    // Harassment keywords
    const harassmentKeywords = [
      'slut', 'whore', 'bitch', 'cunt', 'dumb', 'stupid', 'ugly',
      'fat', 'worthless', 'useless', 'nobody', 'loser'
    ];

    // Threat keywords
    const threatKeywords = [
      'kill', 'hurt', 'attack', 'rape', 'assault', 'beat', 'punch',
      'hit', 'harm', 'danger', 'dead', 'die', 'death', 'gun', 'knife',
      'weapon', 'shoot', 'stab', 'strangle', 'choke'
    ];

    // Stalking keywords
    const stalkingKeywords = [
      'follow', 'watch', 'track', 'stalk', 'spy', 'monitor', 'find',
      'locate', 'where', 'home', 'address', 'work', 'school'
    ];

    // Check for harassment
    if (aiSettings.monitoringTypes.includes('harassment')) {
      harassmentKeywords.forEach(keyword => {
        if (lowerText.includes(keyword)) {
          threats.push({
            type: 'harassment',
            keyword: keyword,
            severity: 'medium',
            confidence: 0.8
          });
        }
      });
    }

    // Check for threats
    if (aiSettings.monitoringTypes.includes('threats')) {
      threatKeywords.forEach(keyword => {
        if (lowerText.includes(keyword)) {
          threats.push({
            type: 'threat',
            keyword: keyword,
            severity: 'high',
            confidence: 0.9
          });
        }
      });
    }

    // Check for stalking behavior
    if (aiSettings.monitoringTypes.includes('stalking')) {
      stalkingKeywords.forEach(keyword => {
        if (lowerText.includes(keyword)) {
          threats.push({
            type: 'stalking',
            keyword: keyword,
            severity: 'high',
            confidence: 0.85
          });
        }
      });
    }

    // Check for repeated patterns
    const words = lowerText.split(' ');
    const wordCount = {};
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });

    // Detect obsessive behavior
    Object.entries(wordCount).forEach(([word, count]) => {
      if (count > 3 && (harassmentKeywords.includes(word) || threatKeywords.includes(word))) {
        threats.push({
          type: 'obsessive',
          keyword: word,
          severity: 'high',
          confidence: 0.95,
          frequency: count
        });
      }
    });

    return threats;
  }, [aiSettings.monitoringTypes]);

  // Calculate risk level based on threats
  const calculateRiskLevel = useCallback((threats) => {
    if (threats.length === 0) return 'low';

    const highThreats = threats.filter(t => t.severity === 'high');
    const mediumThreats = threats.filter(t => t.severity === 'medium');
    const lowThreats = threats.filter(t => t.severity === 'low');

    if (highThreats.length >= 2 || highThreats.length >= 1 && mediumThreats.length >= 2) {
      return 'critical';
    } else if (highThreats.length >= 1 || mediumThreats.length >= 3) {
      return 'high';
    } else if (mediumThreats.length >= 1 || lowThreats.length >= 3) {
      return 'medium';
    } else {
      return 'low';
    }
  }, []);

  // Monitor incoming message
  const monitorMessage = useCallback(async (message, sender = 'unknown') => {
    if (!aiSettings.enabled) return;

    const analysis = await analyzeText(message);
    const { riskLevel: newRiskLevel, threats } = analysis;

    // Add to chat history
    const chatEntry = {
      id: Date.now().toString(),
      message,
      sender,
      timestamp: new Date().toISOString(),
      riskLevel: newRiskLevel,
      threats,
      analyzed: true
    };

    setChatHistory(prev => [chatEntry, ...prev.slice(0, 99)]); // Keep last 100 messages

    // Update risk level
    setRiskLevel(newRiskLevel);

    // Add detected threats
    if (threats.length > 0) {
      setDetectedThreats(prev => [...threats, ...prev.slice(0, 49)]); // Keep last 50 threats
    }

    // Handle high risk situations
    if (newRiskLevel === 'critical' || newRiskLevel === 'high') {
      handleHighRiskSituation(chatEntry);
    }

    return analysis;
  }, [aiSettings.enabled, analyzeText]);

  // Handle high risk situations
  const handleHighRiskSituation = useCallback((chatEntry) => {
    const riskMessage = `🚨 HIGH RISK DETECTED 🚨\n\nRisk Level: ${chatEntry.riskLevel.toUpperCase()}\nThreats: ${chatEntry.threats.length}\nMessage: "${chatEntry.message}"\nSender: ${chatEntry.sender}`;

    console.warn(riskMessage);
    toast.error(`High risk content detected! Risk level: ${chatEntry.riskLevel}`);

    // Auto-trigger SOS for critical threats
    if (chatEntry.riskLevel === 'critical' && aiSettings.autoAlert) {
      toast.error('Critical threat detected! Triggering SOS...');
      triggerSOS();
    }

    // Show detailed threat analysis
    showThreatAnalysis(chatEntry);
  }, [aiSettings.autoAlert, triggerSOS]);

  // Show threat analysis modal
  const showThreatAnalysis = useCallback((chatEntry) => {
    // This would show a modal with detailed threat analysis
    // For now, we'll just log it
    console.log('Threat Analysis:', {
      message: chatEntry.message,
      riskLevel: chatEntry.riskLevel,
      threats: chatEntry.threats,
      recommendations: getSafetyRecommendations(chatEntry.riskLevel)
    });
  }, []);

  // Get safety recommendations
  const getSafetyRecommendations = useCallback((riskLevel) => {
    const recommendations = {
      low: [
        'Continue monitoring the conversation',
        'Stay alert for any escalation',
        'Keep evidence of all communications'
      ],
      medium: [
        'Consider blocking the sender',
        'Document all interactions',
        'Inform a trusted person about the situation',
        'Consider reporting to authorities'
      ],
      high: [
        'Immediately block the sender',
        'Stop all communication',
        'Contact law enforcement',
        'Inform emergency contacts',
        'Consider changing your routine'
      ],
      critical: [
        '🚨 IMMEDIATE ACTION REQUIRED 🚨',
        'Contact law enforcement immediately',
        'Trigger emergency protocols',
        'Move to a safe location',
        'Inform all emergency contacts',
        'Document everything for evidence'
      ]
    };

    return recommendations[riskLevel] || recommendations.low;
  }, []);

  // Start monitoring
  const startMonitoring = useCallback(() => {
    setIsMonitoring(true);
    setRiskLevel('low');
    setDetectedThreats([]);
    toast.success('AI monitoring started');
  }, []);

  // Stop monitoring
  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
    toast.success('AI monitoring stopped');
  }, []);

  // Update AI settings
  const updateAISettings = useCallback((settings) => {
    setAISettings(prev => ({ ...prev, ...settings }));
    toast.success('AI settings updated');
  }, []);

  // Test AI monitoring
  const testAIMonitoring = useCallback(async () => {
    const testMessages = [
      'Hello, how are you?',
      'You look beautiful today',
      'I know where you live',
      'I will hurt you if you don\'t respond',
      'You\'re such a stupid person'
    ];

    toast.success('Testing AI monitoring with sample messages...');

    for (const message of testMessages) {
      await monitorMessage(message, 'test-sender');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Delay between messages
    }

    toast.success('AI monitoring test completed');
  }, [monitorMessage]);

  // Clear chat history
  const clearChatHistory = useCallback(() => {
    setChatHistory([]);
    setDetectedThreats([]);
    setRiskLevel('low');
    toast.success('Chat history cleared');
  }, []);

  // Get AI statistics
  const getAIStats = useCallback(() => {
    const totalMessages = chatHistory.length;
    const highRiskMessages = chatHistory.filter(msg => msg.riskLevel === 'high' || msg.riskLevel === 'critical').length;
    const totalThreats = detectedThreats.length;
    const threatTypes = [...new Set(detectedThreats.map(t => t.type))];

    return {
      totalMessages,
      highRiskMessages,
      totalThreats,
      threatTypes,
      currentRiskLevel: riskLevel,
      isMonitoring
    };
  }, [chatHistory, detectedThreats, riskLevel, isMonitoring]);

  // Export chat data for evidence
  const exportChatData = useCallback(() => {
    const exportData = {
      timestamp: new Date().toISOString(),
      chatHistory,
      detectedThreats,
      aiSettings,
      statistics: getAIStats()
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-evidence-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    toast.success('Chat data exported successfully');
  }, [chatHistory, detectedThreats, aiSettings, getAIStats]);

  const value = {
    chatHistory,
    isMonitoring,
    aiSettings,
    riskLevel,
    detectedThreats,
    monitorMessage,
    startMonitoring,
    stopMonitoring,
    updateAISettings,
    testAIMonitoring,
    clearChatHistory,
    getAIStats,
    exportChatData,
    getSafetyRecommendations
  };

  return (
    <AIContext.Provider value={value}>
      {children}
    </AIContext.Provider>
  );
}; 