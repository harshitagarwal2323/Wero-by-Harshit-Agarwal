import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, AlertCircle, Mic, MicOff } from 'lucide-react';
import { CivicIssue } from '../types';
import { RECENT_NOTICES, AUTHORITY_MAPPING } from '../data';
import { useSpeechToText } from '../hooks/useSpeechToText';

interface WeroAssistantProps {
  issues: CivicIssue[];
}

interface ChatMessage {
  sender: 'user' | 'wero';
  text: string;
  isEmergency?: boolean;
}

export default function WeroAssistant({ issues }: WeroAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'wero',
      text: "Hello, I am Wero, your civic assistant. How can I help you today? You can ask me to look up complaint statuses, summarize active public notices, or find the correct municipal authority to report a problem."
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTakingLong, setIsTakingLong] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadingTimerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current) {
        clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  const {
    isListening,
    supported,
    lang,
    changeLanguage,
    error: speechError,
    toggleListening
  } = useSpeechToText((transcript) => {
    setInputValue(prev => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${transcript}` : transcript;
    });
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Construct grounding context from actual live application data
  const getGroundingContext = () => {
    const noticesStr = RECENT_NOTICES.map(n => 
      `- [Notice ID: ${n.id}] Title: "${n.title}", Urgency: ${n.urgency}, Date: ${n.date}, Authority: ${n.authority}, Details: "${n.content}"`
    ).join('\n');

    const issuesStr = issues.map(i => 
      `- [Complaint ID: ${i.id}] Category: ${i.category}, Title: "${i.title}", Status: "${i.status}", Location: "${i.location}", Pincode: "${i.pincode}", City: "${i.city}", State: "${i.state}", Upvotes/Confirmations: ${i.confirmedCount}, Assigned Authority: "${i.assignedAuthority}", Details: "${i.description}"`
    ).join('\n');

    const routingStr = Object.entries(AUTHORITY_MAPPING).map(([category, dept]) => 
      `- Category: "${category}" is routed directly to: "${dept}"`
    ).join('\n');

    return `
=== REGION JURISDICTION ===
Universally supports all cities, districts, and states across India. Context dynamically adapts based on the user's real or manually selected GPS location coordinates.

=== DEPARTMENT ROUTING RULES ===
${routingStr}

=== ACTIVE PUBLIC NOTICES & ADVISORIES ===
${noticesStr}

=== CURRENT TRACKED COMPLAINTS ===
${issuesStr}
    `.trim();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue;
    setInputValue('');
    setError(null);

    // Append user message
    const updatedMessages = [...messages, { sender: 'user', text: userText } as ChatMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setIsTakingLong(false);

    if (loadingTimerRef.current) {
      clearTimeout(loadingTimerRef.current);
    }
    loadingTimerRef.current = setTimeout(() => {
      setIsTakingLong(true);
    }, 3000);

    try {
      const platformContext = getGroundingContext();

      // Check if user is describing an emergency (simple heuristic)
      const lowercaseText = userText.toLowerCase();
      const hasEmergencyKeywords = ['fire', 'spark', 'electric shock', 'live wire', 'leakage flood', 'accident', 'injury', 'hazard', 'emergency', 'danger', '112', 'casualty'].some(keyword => lowercaseText.includes(keyword));

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          platformContext
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to connect with Wero Assistant.');
      }

      const data = await res.json();
      
      setMessages(prev => [
        ...prev,
        {
          sender: 'wero',
          text: data.text,
          isEmergency: hasEmergencyKeywords
        }
      ]);
    } catch (err: any) {
      console.error('Wero assistant error:', err);
      setError(err.message || 'Wero Assistant is temporarily unavailable. Please try again.');
    } finally {
      if (loadingTimerRef.current) {
        clearTimeout(loadingTimerRef.current);
        loadingTimerRef.current = null;
      }
      setIsLoading(false);
      setIsTakingLong(false);
    }
  };

  const renderMessageText = (text: string, isWero: boolean) => {
    // Split by newlines
    const lines = text.split('\n');
    return (
      <div className="space-y-1 text-left">
        {lines.map((line, lineIdx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={lineIdx} className="h-1" />;

          // Check if it's a bullet point
          const isBullet = trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ');
          let cleanLine = trimmed;
          if (isBullet) {
            cleanLine = trimmed.replace(/^([\*\-•]\s+)/, '');
          }

          // Replace **text** with bold tags
          const parts = [];
          const regex = /\*\*(.*?)\*\*/g;
          let match;
          let lastIndex = 0;

          while ((match = regex.exec(cleanLine)) !== null) {
            const matchIndex = match.index;
            if (matchIndex > lastIndex) {
              parts.push(cleanLine.substring(lastIndex, matchIndex));
            }
            parts.push(
              <strong key={matchIndex} className={`font-bold ${isWero ? 'text-gray-900 font-extrabold' : 'text-white font-extrabold'}`}>
                {match[1]}
              </strong>
            );
            lastIndex = regex.lastIndex;
          }

          if (lastIndex < cleanLine.length) {
            parts.push(cleanLine.substring(lastIndex));
          }

          const content = parts.length > 0 ? parts : cleanLine;

          if (isBullet) {
            return (
              <div key={lineIdx} className="flex items-start space-x-1.5 ml-2 mt-0.5">
                <span className={`${isWero ? 'text-brand-primary' : 'text-brand-accent'} mt-1 flex-shrink-0`}>•</span>
                <span className={`text-xs font-sans font-semibold leading-normal ${isWero ? 'text-gray-700' : 'text-white/90'}`}>{content}</span>
              </div>
            );
          }

          return (
            <p key={lineIdx} className={`text-xs font-sans font-semibold leading-normal ${isWero ? 'text-gray-700' : 'text-white'}`}>
              {content}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <>
      {/* FLOATING CHAT TRIGGER BUTTON - EXACTLY ABOVE EMERGENCY BUTTON */}
      <div className="fixed bottom-36 md:bottom-24 right-6 z-50">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center space-x-2 px-5 py-3.5 bg-brand-dark-slate hover:bg-[#25363e] text-brand-accent font-sans text-xs font-bold uppercase tracking-wider rounded-full shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer border-2 border-white"
        >
          <MessageSquare className="h-4.5 w-4.5 text-brand-accent" />
          <span>Ask Wero</span>
        </button>
      </div>

      {/* CHATBOX PANEL DRAWER */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-end p-4 md:p-6 bg-black/30 backdrop-blur-xs pointer-events-none">
          <div className="w-full max-w-md h-[550px] bg-[#fbf9f4] border border-[#ebdcb9] rounded-2xl shadow-2xl overflow-hidden flex flex-col pointer-events-auto animate-in slide-in-from-bottom duration-300">
            
            {/* Header - Matching bluish brand-dark-slate theme */}
            <div className="bg-brand-dark-slate p-4 text-white flex items-center justify-between text-left">
              <div className="flex items-center space-x-2.5">
                <div className="bg-brand-accent/15 p-1.5 rounded-lg border border-brand-accent/35">
                  <MessageSquare className="h-4.5 w-4.5 text-brand-accent" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-bold text-brand-accent leading-none">Wero Assistant</h3>
                  <span className="text-[9px] font-mono tracking-widest text-white/40 uppercase font-bold block mt-1">Grounding Engine Active</span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5 text-gray-300 hover:text-white" />
              </button>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#faf8f3]">
              {messages.map((msg, index) => {
                const isWero = msg.sender === 'wero';
                return (
                  <div
                    key={index}
                    className={`flex flex-col ${isWero ? 'items-start' : 'items-end'} space-y-1`}
                  >
                    {/* Role Label */}
                    <span className="text-[9px] font-mono uppercase tracking-wider text-gray-400 font-bold px-1">
                      {isWero ? 'Wero' : 'Citizen'}
                    </span>
                    
                    {/* Message Bubble */}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm font-sans font-medium leading-relaxed shadow-xs border ${
                        isWero
                          ? 'bg-white text-gray-800 border-[#ebdcb9] rounded-tl-none'
                          : 'bg-brand-primary text-white border-brand-primary rounded-tr-none'
                      }`}
                    >
                      {renderMessageText(msg.text, isWero)}

                      {/* Display a prominent alert warning if emergency described */}
                      {msg.isEmergency && isWero && (
                        <div className="mt-3 p-2 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg flex items-start space-x-2 font-semibold">
                          <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                          <span>CRITICAL HELPLINES ARE ACTIVE: DIAL 112 DIRECTLY IN CASE OF AN ACTIVE EMERGENCY.</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Chat loading states */}
              {isLoading && (
                <div className="flex flex-col items-start space-y-1">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-gray-400 font-bold px-1">
                    Wero
                  </span>
                  <div className="bg-white text-gray-500 border border-[#ebdcb9] rounded-2xl rounded-tl-none px-4 py-3 text-xs font-semibold font-sans flex flex-col space-y-2 animate-pulse shadow-xs max-w-[85%] text-left">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="h-3.5 w-3.5 text-brand-primary animate-spin" />
                      <span>Wero is formulating a response...</span>
                    </div>
                    {isTakingLong && (
                      <div className="text-[10px] text-gray-500 font-mono italic pl-2.5 border-l-2 border-brand-accent-coral/60 animate-in fade-in duration-300">
                        Wero is analyzing database records, finding departments and local guidelines. This is taking slightly longer than usual... Thank you for your patience!
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Error state */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2 text-red-800 text-xs font-sans">
                  <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                  <div className="space-y-1">
                    <p className="font-bold">Connection Failed</p>
                    <p className="text-[11px] text-red-700 font-mono leading-normal">{error}</p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Speech error indicator if any */}
            {speechError && (
              <div className="px-4 py-1.5 bg-red-50 border-t border-[#ebdcb9]/40 text-[10px] font-mono text-red-600 text-left">
                {speechError}
              </div>
            )}

            {/* Listening Banner */}
            {isListening && (
              <div className="px-4 py-1.5 bg-brand-accent/10 border-t border-[#ebdcb9]/40 flex items-center justify-between text-[11px] font-semibold text-brand-dark-slate animate-pulse">
                <div className="flex items-center space-x-1.5">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span>Listening... Speak in English or Hindi (हिंदी)</span>
                </div>
                <span className="text-[10px] text-gray-500 font-mono">Press the mic button to stop recording</span>
              </div>
            )}

            {/* Input Bar */}
            <div className="border-t border-[#ebdcb9] bg-white p-3 text-left">
              <form onSubmit={handleSendMessage} className="flex items-center space-x-1.5">
                {supported && (
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`p-2.5 rounded-xl transition-all border cursor-pointer flex-shrink-0 ${
                      isListening
                        ? 'bg-red-50 border-red-200 text-red-600 animate-pulse'
                        : 'bg-gray-50 border-[#ebdcb9] text-gray-500 hover:bg-gray-100'
                    }`}
                    title={isListening ? "Stop listening" : "Start speaking"}
                  >
                    {isListening ? <MicOff className="h-4 w-4 text-red-600" /> : <Mic className="h-4 w-4" />}
                  </button>
                )}
                
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask Wero about notice bulletins or complaints..."
                  disabled={isLoading}
                  className="flex-1 bg-gray-50 border border-[#ebdcb9] rounded-xl px-4 py-2.5 text-sm font-sans placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary text-gray-800"
                />
                
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading}
                  className="p-2.5 bg-brand-primary text-white hover:bg-brand-primary/90 rounded-xl transition-colors cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
