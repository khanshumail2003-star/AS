import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, ArrowLeft, Bot, User, Loader2 } from 'lucide-react';
import Markdown from 'react-markdown';
import { GoogleGenAI } from '@google/genai';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface AiAdvisorProps {
  onBack: () => void;
}

export default function AiAdvisor({ onBack }: AiAdvisorProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...messages.map(m => ({ role: m.role, parts: [{ text: m.content }] })),
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: "You are PrivyAI Advisor, a helpful, secure, and private AI assistant. Your goal is to provide insightful advice while maintaining a professional and secure tone."
        }
      });

      const aiResponse = response.text || "I'm sorry, I couldn't generate a response.";
      setMessages(prev => [...prev, { role: 'model', content: aiResponse }]);
    } catch (error) {
      console.error('Gemini Error:', error);
      setMessages(prev => [...prev, { role: 'model', content: "Error: Failed to connect to AI Advisor. Please check your connection." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-black/20 rounded-3xl overflow-hidden border border-white/10 backdrop-blur-md">
      <header className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-xl">
            <Bot className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-xl font-bold text-white">AI Advisor</h2>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
            <Bot className="w-16 h-16 text-blue-400 mb-2" />
            <p className="text-white text-lg">Hello! I'm your AI Advisor. How can I help you today?</p>
          </div>
        )}
        
        <AnimatePresence initial={false}>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex w-full gap-4",
                message.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                message.role === 'user' ? "bg-purple-500/20" : "bg-blue-500/20"
              )}>
                {message.role === 'user' ? <User className="w-6 h-6 text-purple-400" /> : <Bot className="w-6 h-6 text-blue-400" />}
              </div>
              <div className={cn(
                "max-w-[80%] p-4 rounded-2xl text-white/90 leading-relaxed",
                message.role === 'user' 
                  ? "bg-purple-500/10 rounded-tr-none border border-purple-500/20" 
                  : "bg-blue-500/10 rounded-tl-none border border-blue-500/20"
              )}>
                <div className="markdown-body prose prose-invert max-w-none">
                  <Markdown>{message.content}</Markdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
              <Bot className="w-6 h-6 text-blue-400 animate-pulse" />
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-2xl rounded-tl-none">
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            </div>
          </motion.div>
        )}
      </div>

      <div className="p-4 bg-white/5 border-t border-white/10">
        <div className="relative flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask anything..."
            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="p-4 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-blue-500 rounded-2xl text-white transition-all shadow-lg shadow-blue-500/20"
          >
            <Send className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
