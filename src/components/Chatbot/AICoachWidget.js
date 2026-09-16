import React, { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { getGroqChatCompletion } from '../../services/groqService';
import './AICoachWidget.css';

const AICoachWidget = () => {
  const token = useSelector((state) => state.auth?.access_token);
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi there! I am your True You AI Coach. How can I help you grow today?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const toggleWidget = () => setIsOpen(!isOpen);

  // Reset chat when authentication state changes
  useEffect(() => {
    setMessages([
      { role: 'assistant', content: 'Hi there! I am your True You AI Coach. How can I help you grow today?' }
    ]);
  }, [token]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = { role: 'user', content: inputValue };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Send only recent conversation history to save tokens
      const recentMessages = [...messages, userMessage].slice(-6);
      const replyContent = await getGroqChatCompletion(recentMessages);
      
      setMessages((prev) => [...prev, { role: 'assistant', content: replyContent }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Oops! Something went wrong.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="ai-coach-container">
      {isOpen && (
        <div className="ai-coach-window">
          <div className="ai-coach-header">
            <h4>True You AI Coach</h4>
            <button onClick={toggleWidget} className="ai-coach-close-btn">&times;</button>
          </div>
          <div className="ai-coach-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`ai-coach-message ${msg.role}`}>
                <div className="message-content">
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="ai-coach-message assistant">
                <div className="message-content loading-dots">
                  <span>.</span><span>.</span><span>.</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <form className="ai-coach-input-area" onSubmit={handleSendMessage}>
            <input
              type="text"
              placeholder="Ask for guidance..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !inputValue.trim()}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.01 21L23 12L2.01 3L2 10l15 2-15 2z" fill="currentColor"/>
              </svg>
            </button>
          </form>
        </div>
      )}
      
      {!isOpen && (
        <button className="ai-coach-toggle-btn" onClick={toggleWidget}>
          <span className="online-indicator"></span>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z" fill="currentColor"/>
            <path d="M8 11h8v2H8z" fill="currentColor" />
            <path d="M8 7h8v2H8z" fill="currentColor" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default AICoachWidget;
