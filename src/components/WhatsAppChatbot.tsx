import React, { useState } from 'react';
import { Send, X } from 'lucide-react';

const WHATSAPP_NUMBER = '917776827177';

interface ChatMessage {
  id: number;
  sender: 'bot' | 'user';
  text: string;
}

const QUICK_REPLIES = [
  {
    label: 'Book a Live Demo',
    reply:
      'We would love to show you NexaCare 360 AI in action! Click "Start WhatsApp Chat" below to schedule your personalized hospital demo.',
    waText: 'Hi NexaCare 360 AI team, I would like to book a live demo for our hospital.',
  },
  {
    label: '7 Role Dashboards',
    reply:
      'NexaCare 360 AI includes dedicated workspaces for Admin, Doctors, Nurses, Pharmacy, Lab, Finance, and Patients. Tap below to get a walkthrough on WhatsApp.',
    waText: 'Hi, I would like to learn more about the 7 role-based dashboards in NexaCare 360 AI.',
  },
  {
    label: 'Pricing & Plans',
    reply:
      'Our plans scale with your hospital size and modules. Message us on WhatsApp for a tailored quote.',
    waText: 'Hi, could you share pricing and plan details for NexaCare 360 AI?',
  },
  {
    label: 'Contact & Support',
    reply:
      'Our Pune team is available at +91 7776827177 and info@shekruweb.com. Tap below to chat with us directly on WhatsApp.',
    waText: 'Hi NexaCare 360 AI team, I have a question and would like to connect.',
  },
];

function WhatsAppIcon({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16 3C8.82 3 3 8.82 3 16c0 2.49.7 4.82 1.92 6.8L3.66 28.5l5.86-1.23A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3Zm7.56 18.3c-.32.9-1.84 1.72-2.55 1.82-.66.1-1.5.14-2.42-.15-.56-.18-1.28-.42-2.2-.82-3.87-1.67-6.4-5.57-6.59-5.83-.2-.26-1.58-2.1-1.58-4.01 0-1.9 1-2.84 1.35-3.23.35-.39.77-.49 1.03-.49.26 0 .52 0 .74.01.24.01.56-.09.88.67.32.77 1.1 2.67 1.2 2.86.1.2.16.43.03.69-.13.26-.2.43-.39.66-.2.23-.41.51-.58.69-.2.2-.4.41-.17.81.23.39 1.02 1.68 2.19 2.72 1.5 1.34 2.77 1.76 3.16 1.96.39.2.62.17.85-.1.23-.26.98-1.14 1.24-1.54.26-.39.52-.33.88-.2.36.13 2.28 1.07 2.67 1.27.39.2.65.29.74.46.1.16.1.94-.22 1.84Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function WhatsAppChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [selectedWaText, setSelectedWaText] = useState(
    'Hi NexaCare 360 AI team, I would like to know more about your Hospital OS.'
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! Welcome to NexaCare 360 AI. Pick a quick topic or type a message to chat with us on WhatsApp.',
    },
  ]);

  const openWhatsApp = (text: string) => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleQuickReply = (item: (typeof QUICK_REPLIES)[number]) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'user', text: item.label },
      { id: Date.now() + 1, sender: 'bot', text: item.reply },
    ]);
    setSelectedWaText(item.waText);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      openWhatsApp(selectedWaText);
      return;
    }
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'user', text: trimmed },
    ]);
    setInput('');
    openWhatsApp(trimmed);
  };

  return (
    <div className="wa-chatbot-root">
      {isOpen && (
        <div className="wa-chat-window" role="dialog" aria-label="WhatsApp Chatbot">
          <div className="wa-chat-header">
            <div className="wa-chat-header-info">
              <div className="wa-chat-avatar">
                <WhatsAppIcon size={20} />
              </div>
              <div>
                <div className="wa-chat-title">NexaCare 360 AI</div>
                <div className="wa-chat-status">
                  <span className="wa-status-dot" />
                  Typically replies in minutes
                </div>
              </div>
            </div>
            <button
              type="button"
              className="wa-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close WhatsApp chat"
            >
              <X size={18} />
            </button>
          </div>

          <div className="wa-chat-body">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`wa-msg ${msg.sender === 'user' ? 'wa-msg-user' : 'wa-msg-bot'}`}
              >
                {msg.text}
              </div>
            ))}

            <div className="wa-quick-replies">
              {QUICK_REPLIES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="wa-quick-chip"
                  onClick={() => handleQuickReply(item)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="wa-chat-footer">
            <button
              type="button"
              className="wa-start-chat-btn"
              onClick={() => openWhatsApp(selectedWaText)}
            >
              <WhatsAppIcon size={18} />
              Start WhatsApp Chat
            </button>

            <form className="wa-input-row" onSubmit={handleSend}>
              <input
                type="text"
                className="wa-input"
                placeholder="Type your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Message for WhatsApp"
              />
              <button type="submit" className="wa-send-btn" aria-label="Send on WhatsApp">
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        type="button"
        className="wa-fab"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close WhatsApp chatbot' : 'Open WhatsApp chatbot'}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={24} /> : <WhatsAppIcon size={28} />}
        {!isOpen && <span className="wa-fab-badge" aria-hidden="true" />}
      </button>
    </div>
  );
}
