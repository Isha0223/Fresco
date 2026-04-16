import React, { useState } from 'react';
import './Chatbot.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! 👋 I'm Fresco AI. How can I help you today?\n- Donating food\n- Finding food\n- Waste reduction\n- NGO info",
      isBot: true,
    },
  ]);
  const [input, setInput] = useState('');

  const aiResponses = {
    donate:
      'To donate food:\n1. Login as Caterer/User\n2. Go to Dashboard\n3. Add Food Listing',
    find:
      'To find food:\n1. Login as User/NGO\n2. Go to Dashboard or Map\n3. Request food',
    waste:
      'Reduce waste by:\n- Donating regularly\n- Tracking analytics\n- Following AI tips',
    ngo:
      'NGOs can:\n- View nearby food\n- Accept requests\n- Manage distribution',
    predict:
      'AI predicts waste using patterns like time, food type, and history.',
    default:
      'Please ask about:\n- Donate\n- Find food\n- Waste\n- NGO',
  };

  const getBotResponse = (msg) => {
    const text = msg.toLowerCase();

    if (text.includes('donate')) return aiResponses.donate;
    if (text.includes('find')) return aiResponses.find;
    if (text.includes('waste')) return aiResponses.waste;
    if (text.includes('ngo')) return aiResponses.ngo;
    if (text.includes('predict')) return aiResponses.predict;

    return aiResponses.default;
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      text: input,
      isBot: false,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    setTimeout(() => {
      const botMessage = {
        id: messages.length + 2,
        text: getBotResponse(input),
        isBot: true,
      };

      setMessages((prev) => [...prev, botMessage]);
    }, 500);
  };

  return (
    <div className="chatbot-container">
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <h3>🤖 Fresco AI Assistant</h3>
            <button className="close-btn" onClick={() => setIsOpen(false)}>
              ×
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`message ${
                  msg.isBot ? 'bot-message' : 'user-message'
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          <div className="chatbot-input">
            <input
              type="text"
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button onClick={handleSend}>Send</button>
          </div>
        </div>
      )}

      <button
        className="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
      >
        💬
      </button>
    </div>
  );
};

export default Chatbot;