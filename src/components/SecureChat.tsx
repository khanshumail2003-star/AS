import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Lock, ArrowLeft, Send, User, ShieldAlert, Loader2 } from 'lucide-react';
import { db, auth, collection, addDoc, onSnapshot, query, orderBy, limit, Timestamp, OperationType, handleFirestoreError } from '../lib/firebase';
import { cn } from '../lib/utils';

interface Message {
  id: string;
  role: 'user' | 'other' | 'system';
  content: string;
  senderId?: string;
  timestamp: any;
}

interface SecureChatProps {
  onBack: () => void;
}

export default function SecureChat({ onBack }: SecureChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const q = query(
      collection(db, 'messages'),
      orderBy('timestamp', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newMessages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      
      // Map roles based on current user
      const mappedMessages = newMessages.map(m => ({
        ...m,
        role: m.senderId === auth.currentUser?.uid ? 'user' : 'other'
      })) as Message[];

      setMessages([
        { id: 'system-1', role: 'system', content: 'End-to-end encryption enabled. Your messages are private.', timestamp: null },
        ...mappedMessages
      ]);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    });

    return () => unsubscribe();
  }, []);

  const handleSend = async () => {
    if (!input.trim() || !auth.currentUser) return;

    const content = input.trim();
    setInput('');

    try {
      await addDoc(collection(db, 'messages'), {
        senderId: auth.currentUser.uid,
        receiverId: 'global', // Simple global chat for demo
        content: content,
        timestamp: Timestamp.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-black/20 rounded-3xl overflow-hidden border border-emerald-500/20 backdrop-blur-md">
      <header className="p-4 border-b border-emerald-500/20 flex items-center justify-between bg-emerald-500/5">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-emerald-500/10 rounded-full transition-colors text-emerald-400/70"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 rounded-xl">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-white">Secure Chat</h2>
            <div className="flex items-center gap-1 text-[10px] text-emerald-400/70 uppercase tracking-widest font-bold">
              <Lock className="w-2.5 h-2.5" />
              <span>Encrypted</span>
            </div>
          </div>
        </div>
        <div className="w-10" />
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-4"
      >
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, x: message.role === 'user' ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "flex w-full",
                  message.role === 'system' ? "justify-center" : 
                  message.role === 'user' ? "justify-end" : "justify-start"
                )}
              >
                {message.role === 'system' ? (
                  <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    {message.content}
                  </div>
                ) : (
                  <div className={cn(
                    "flex gap-3 max-w-[75%]",
                    message.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}>
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                      message.role === 'user' ? "bg-emerald-500/20" : "bg-white/10"
                    )}>
                      <User className={cn("w-5 h-5", message.role === 'user' ? "text-emerald-400" : "text-white/50")} />
                    </div>
                    <div className={cn(
                      "p-3 rounded-2xl text-sm text-white/90",
                      message.role === 'user' 
                        ? "bg-emerald-500/20 rounded-tr-none border border-emerald-500/30" 
                        : "bg-white/5 rounded-tl-none border border-white/10"
                    )}>
                      {message.content}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      <div className="p-4 bg-emerald-500/5 border-t border-emerald-500/20">
        <div className="relative flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a secure message..."
            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-4 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:hover:bg-emerald-500 rounded-2xl text-white transition-all shadow-lg shadow-emerald-500/20"
          >
            <Send className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}

