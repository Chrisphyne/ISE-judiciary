import React, { useState, useEffect } from 'react'
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  Volume2, 
  Send, 
  Mic, 
  FileText,
  Calendar,
  Users,
  MapPin,
  Clock,
  Gavel
} from 'lucide-react'
import { useNavigate, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import CaseService from '../../services/caseService'

const CaseDetails = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { caseNumber } = useParams()
  const { user } = useAuth()
  
  const [caseData, setCaseData] = useState(location.state?.caseData || null)
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(!location.state?.caseData)
  const [activeTab, setActiveTab] = useState('overview')
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(1800) // 30 minutes
  const [chatMessages, setChatMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [isRecording, setIsRecording] = useState(false)

  useEffect(() => {
    const fetchCaseDetails = async () => {
      if (!caseData && caseNumber) {
        try {
          setLoading(true);
          const response = await CaseService.getCaseByNumber(caseNumber);
          setCaseData(response.data.case);
          setDocuments(response.data.documents || []);
        } catch (error) {
          console.error('Error fetching case details:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchCaseDetails();
  }, [caseNumber, caseData]);

  // Mock transcript data
  const transcript = [
    { time: '00:02:15', speaker: 'JUDGE', text: 'This hearing is now in session. Case number ' + (caseData?.case_number || caseNumber) + '. Please state your names for the record.' },
    { time: '00:02:45', speaker: 'APPLICANT', text: 'Your Honor, I am ' + (caseData?.applicant_name || 'John Doe') + ', representing myself in this matter.' },
    { time: '00:03:10', speaker: 'RESPONDENT', text: 'Your Honor, I am ' + (caseData?.respondent_name || 'Jane Smith') + ', also representing myself.' },
    { time: '00:03:30', speaker: 'JUDGE', text: 'Thank you. This is a ' + (caseData?.case_type || 'civil') + ' matter. Applicant, please present your case.' },
    { time: '00:04:00', speaker: 'APPLICANT', text: 'Your Honor, this case involves ' + (caseData?.description || 'a dispute that requires judicial resolution') + '.' },
    { time: '00:05:30', speaker: 'RESPONDENT', text: 'Your Honor, I respectfully disagree with the applicant\'s characterization of the facts.' },
    { time: '00:07:15', speaker: 'JUDGE', text: 'I have reviewed the submitted documents. Let me ask some clarifying questions.' }
  ];

  // AI suggested prompts
  const suggestedPrompts = [
    'Summarize the key arguments presented by both parties',
    'Identify the main points of law cited in this case',
    'What evidence was presented by the applicant?',
    'Draft a neutral summary of the hearing proceedings',
    'Analyze the legal precedents relevant to this case',
    'What are the potential outcomes for this case?'
  ];

  // Initial AI messages
  useEffect(() => {
    if (caseData) {
      setChatMessages([
        {
          id: 1,
          type: 'ai',
          content: `Hello, Your Honor. I have reviewed the complete case file for ${caseData.case_number}. I'm ready to assist you with case analysis, legal research, and drafting. How may I help you today?`,
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    }
  }, [caseData]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (time) => {
    setCurrentTime(time);
    // In a real implementation, this would seek the audio player
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date().toLocaleTimeString()
    };

    setChatMessages(prev => [...prev, userMessage]);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        type: 'ai',
        content: generateAIResponse(inputMessage),
        timestamp: new Date().toLocaleTimeString()
      };
      setChatMessages(prev => [...prev, aiResponse]);
    }, 1000);

    setInputMessage('');
  };

  const generateAIResponse = (message) => {
    // Simple AI response simulation based on message content
    if (message.toLowerCase().includes('summarize')) {
      return `Based on the case file for ${caseData?.case_number}, this is a ${caseData?.case_type} dispute involving ${caseData?.applicant_name} and ${caseData?.respondent_name}. The main issue centers around ${caseData?.description}. The applicant seeks resolution through the court, while the respondent contests the claims.`;
    } else if (message.toLowerCase().includes('evidence')) {
      return 'The evidence presented includes documentary evidence, witness statements, and supporting materials as outlined in the case file. The applicant has submitted their statement of claim along with supporting documents.';
    } else if (message.toLowerCase().includes('law') || message.toLowerCase().includes('legal')) {
      return 'This case falls under the jurisdiction of the ' + (caseData?.judicial_division || 'relevant division') + '. The applicable legal framework includes relevant statutes and case law precedents in ' + (caseData?.case_type || 'this area') + ' matters.';
    } else {
      return 'I understand your query regarding this case. Based on the case file and hearing transcript, I can provide detailed analysis and assistance. Could you please specify what particular aspect you\'d like me to focus on?';
    }
  };

  const handlePromptClick = (prompt) => {
    setInputMessage(prompt);
  };

  const handleMicClick = () => {
    setIsRecording(!isRecording);
    // In a real implementation, this would start/stop voice recording
    if (!isRecording) {
      setTimeout(() => {
        setIsRecording(false);
        setInputMessage('Voice input: ' + inputMessage);
      }, 2000);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const tabs = [
    { id: 'overview', name: 'Case Overview', icon: FileText },
    { id: 'transcript', name: 'Hearing Recording & Transcript', icon: Play },
    { id: 'ai-assistant', name: 'AI Judgement Assistant', icon: Gavel }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Case Not Found</h3>
          <p className="text-gray-600">The requested case could not be found.</p>
          <button 
            onClick={() => navigate('/case-management/hearings')}
            className="mt-4 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            Return to Hearings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Persistent Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/case-management/hearings')}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Case File Review: {caseData.case_number}
              </h1>
              <p className="text-sm text-gray-600">
                {caseData.description} • Status: {caseData.case_status}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500">Presiding Judge</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-teal-500 text-teal-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {/* Case Overview Tab */}
        {activeTab === 'overview' && (
          <div className="h-full overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="space-y-8">
                  {/* Case Summary */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">CASE SUMMARY</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Case Number</label>
                        <p className="text-gray-900 font-medium">{caseData.case_number}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Case Type</label>
                        <p className="text-gray-900">{caseData.case_type}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Date Submitted</label>
                        <p className="text-gray-900">{caseData.date_submitted}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Current Status</label>
                        <p className="text-gray-900">{caseData.case_status}</p>
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-sm font-medium text-gray-600">Case Description</label>
                        <p className="text-gray-900">{caseData.description}</p>
                      </div>
                    </div>
                  </div>

                  {/* Parties Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">PARTIES INVOLVED</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Applicant */}
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-3">Applicant</h4>
                        <div className="space-y-2">
                          <div>
                            <label className="text-sm font-medium text-gray-600">Name</label>
                            <p className="text-gray-900">{caseData.applicant_name}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">ID Number</label>
                            <p className="text-gray-900">{caseData.applicant_id}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Contact</label>
                            <p className="text-gray-900">{caseData.applicant_phone}</p>
                            <p className="text-gray-900 text-sm">{caseData.applicant_email}</p>
                          </div>
                        </div>
                      </div>

                      {/* Respondent */}
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-3">Respondent</h4>
                        <div className="space-y-2">
                          <div>
                            <label className="text-sm font-medium text-gray-600">Name</label>
                            <p className="text-gray-900">{caseData.respondent_name}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">ID Number</label>
                            <p className="text-gray-900">{caseData.respondent_id}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">Contact</label>
                            <p className="text-gray-900">{caseData.respondent_phone}</p>
                            <p className="text-gray-900 text-sm">{caseData.respondent_email}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Court and Hearing Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">COURT & HEARING INFORMATION</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Court Station</label>
                        <p className="text-gray-900">{caseData.court_station}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Judicial Division</label>
                        <p className="text-gray-900">{caseData.judicial_division}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">County</label>
                        <p className="text-gray-900">{caseData.county}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Hearing Mode</label>
                        <p className="text-gray-900">{caseData.mode_of_hearing}</p>
                      </div>
                    </div>
                  </div>

                  {/* Documents */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">CASE DOCUMENTS</h3>
                    {documents.length > 0 ? (
                      <div className="space-y-2">
                        {documents.map((doc, index) => (
                          <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <FileText className="h-5 w-5 text-red-500" />
                              <div>
                                <p className="font-medium text-gray-900">{doc.document_name}</p>
                                <p className="text-xs text-gray-500">
                                  {doc.document_type} • Uploaded: {new Date(doc.upload_date).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-600">No documents available for this case.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hearing Recording & Transcript Tab */}
        {activeTab === 'transcript' && (
          <div className="h-full flex">
            {/* Left Panel - Audio Player */}
            <div className="w-1/2 bg-white border-r border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Hearing Recording</h3>
              
              {/* Audio Waveform Visualization */}
              <div className="bg-gray-900 rounded-lg p-6 mb-4">
                <div className="flex items-center justify-center h-32 mb-4">
                  <div className="flex items-end space-x-1 h-full">
                    {Array.from({ length: 50 }, (_, i) => (
                      <div
                        key={i}
                        className={`w-2 bg-teal-400 rounded-t ${
                          i < (currentTime / duration) * 50 ? 'opacity-100' : 'opacity-30'
                        }`}
                        style={{ 
                          height: `${Math.random() * 80 + 20}%`,
                          cursor: 'pointer'
                        }}
                        onClick={() => handleSeek((i / 50) * duration)}
                      />
                    ))}
                  </div>
                </div>
                
                {/* Audio Controls */}
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={handlePlayPause}
                      className="p-2 bg-teal-600 rounded-full hover:bg-teal-700 transition-colors"
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                    <span className="text-sm">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Volume2 className="h-4 w-4" />
                    <div className="w-20 h-1 bg-gray-600 rounded">
                      <div className="w-3/4 h-full bg-teal-400 rounded"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recording Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Recording Details</h4>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>Date: {caseData.date_submitted}</p>
                  <p>Duration: {formatTime(duration)}</p>
                  <p>Quality: High (48kHz)</p>
                  <p>Participants: Judge, Applicant, Respondent</p>
                </div>
              </div>
            </div>

            {/* Right Panel - Transcript */}
            <div className="w-1/2 bg-white p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">AI-Generated Transcript</h3>
              
              <div className="h-full overflow-y-auto space-y-4">
                {transcript.map((entry, index) => (
                  <div
                    key={index}
                    className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleSeek(parseInt(entry.time.split(':')[1]) * 60 + parseInt(entry.time.split(':')[2]))}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs font-mono text-teal-600">{entry.time}</span>
                      <span className="text-xs font-semibold text-gray-700">{entry.speaker}:</span>
                    </div>
                    <p className="text-sm text-gray-900">{entry.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* AI Judgement Assistant Tab */}
        {activeTab === 'ai-assistant' && (
          <div className="h-full flex flex-col bg-white">
            {/* Suggested Prompts */}
            <div className="border-b border-gray-200 p-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Suggested Analysis</h3>
              <div className="flex flex-wrap gap-2">
                {suggestedPrompts.map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => handlePromptClick(prompt)}
                    className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Window */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-3xl p-4 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-teal-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-2 ${
                      message.type === 'user' ? 'text-teal-100' : 'text-gray-500'
                    }`}>
                      {message.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input Bar */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex items-center space-x-2">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask me about this case..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleMicClick}
                  className={`p-2 rounded-lg transition-colors ${
                    isRecording 
                      ? 'bg-red-600 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Mic className="h-4 w-4" />
                </button>
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim()}
                  className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseDetails;