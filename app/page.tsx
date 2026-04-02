'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  id: string;
  text: string;
  timestamp: string;
  color: string;
}

const COLORS = [
  '#fde68a', // amber-200
  '#bfdbfe', // blue-200
  '#bbf7d0', // green-200
  '#fbcfe8', // pink-200
  '#ddd6fe', // violet-200
  '#fed7aa', // orange-200
  '#ccfbf1', // teal-200
];

export default function MessageWall() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const messageText = inputText.trim();
    const newMessage: Message = {
      id: crypto.randomUUID(),
      text: messageText,
      timestamp: new Date().toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText('');

    // Google Sheets에 저장 시도
    const gasUrl = process.env.NEXT_PUBLIC_GAS_URL;
    if (gasUrl && gasUrl !== 'YOUR_DEPLOYED_GAS_URL_HERE') {
      setIsSyncing(true);
      try {
        await fetch(gasUrl, {
          method: 'POST',
          mode: 'no-cors', 
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ message: messageText }),
        });
        console.log('Saved to Google Sheets');
      } catch (error) {
        console.error('Failed to save to Google Sheets:', error);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-slate-50 dark:bg-slate-950 font-sans overflow-hidden transition-colors duration-300">
      {/* Dynamic Header */}
      <header className="fixed top-0 left-0 right-0 z-20 glass-effect border-b border-white/20 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-200 transition-all hover:scale-105 active:scale-95">
            <svg
              className="w-5 h-5 fill-current"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 leading-tight">
              Message Wall
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Leave your thoughts below
            </p>
          </div>
        </div>
        <div className="text-xs font-medium text-slate-400">
          {messages.length} messages
          {isSyncing && (
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-500 animate-pulse ml-2 text-[10px] font-bold">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" />
              SYNCING...
            </span>
          )}
        </div>
      </header>

      {/* Message List */}
      <main className="flex-1 overflow-y-auto pt-24 pb-32 px-4 md:px-8 custom-scrollbar">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-40 text-slate-400 opacity-60">
              <div className="w-20 h-20 mb-4 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-lg font-medium">Hello? Is anyone there?</p>
              <p className="text-sm">Type something to start the conversation.</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className="message-enter group flex flex-col items-start"
              >
                <div 
                   className="relative p-5 rounded-3xl shadow-md transition-all hover:shadow-xl hover:-translate-y-0.5 border border-white/40 max-w-[85%]"
                   style={{ 
                     backgroundColor: message.color,
                     color: '#1e293b' // Dark navy for readability on pastels
                   }}
                >
                  <p className="text-md font-medium leading-relaxed break-words">
                    {message.text}
                  </p>
                  <div className="absolute -bottom-6 left-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded-full shadow-sm">
                      {message.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Bar Section */}
      <div className="fixed bottom-0 left-0 right-0 p-6 glass-effect border-t border-white/20">
        <div className="max-w-4xl mx-auto relative group">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            rows={1}
            className="w-full pl-6 pr-20 py-4.5 rounded-[2rem] bg-white dark:bg-slate-900 border-none ring-2 ring-slate-200 dark:ring-slate-800 focus:ring-indigo-500 dark:focus:ring-indigo-600 focus:shadow-2xl focus:shadow-indigo-500/10 transition-all duration-300 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 resize-none overflow-hidden"
            style={{ 
              height: 'auto',
              minHeight: '60px'
            }}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim()}
            className="absolute right-2 top-2 bottom-2 px-6 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white font-bold transition-all duration-300 shadow-md flex items-center justify-center transform active:scale-95 group-hover:shadow-indigo-500/30"
          >
            <svg 
              className="w-5 h-5 fill-current" 
              viewBox="0 0 20 20" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </div>
        <p className="text-center text-[10px] text-slate-400 mt-3 font-medium uppercase tracking-tighter">
          Press <span className="text-slate-600 dark:text-slate-300 border px-1 rounded bg-slate-100 dark:bg-slate-800">Enter</span> to send
        </p>
      </div>
    </div>
  );
}
