import React from 'react';
import { motion } from 'motion/react';
import { 
  MessageSquare, 
  ShieldCheck, 
  GraduationCap, 
  DollarSign, 
  EyeOff, 
  Sparkles 
} from 'lucide-react';
import { cn } from '../lib/utils';

interface DashboardCardProps {
  title: string;
  icon: React.ReactNode;
  onClick: () => void;
  color: string;
}

const DashboardCard = ({ title, icon, onClick, color }: DashboardCardProps) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={cn(
      "flex flex-col items-center justify-center p-6 rounded-2xl border border-white/10 transition-all duration-300",
      "bg-white/5 hover:bg-white/10 backdrop-blur-sm group",
      color
    )}
  >
    <div className="mb-4 p-4 rounded-xl bg-white/5 group-hover:bg-white/10 transition-colors">
      {icon}
    </div>
    <span className="text-lg font-semibold text-white/90">{title}</span>
  </motion.button>
);

interface DashboardProps {
  onNavigate: (screen: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const cards = [
    { id: 'ai-advisor', title: 'AI Advisor', icon: <MessageSquare className="w-8 h-8 text-blue-400" />, color: 'hover:border-blue-500/50' },
    { id: 'secure-chat', title: 'Secure Chat', icon: <ShieldCheck className="w-8 h-8 text-emerald-400" />, color: 'hover:border-emerald-500/50' },
    { id: 'student-hub', title: 'Student Hub', icon: <GraduationCap className="w-8 h-8 text-purple-400" />, color: 'hover:border-purple-500/50' },
    { id: 'earn-money', title: 'Earn Money', icon: <DollarSign className="w-8 h-8 text-amber-400" />, color: 'hover:border-amber-500/50' },
    { id: 'private-mode', title: 'Private Mode', icon: <EyeOff className="w-8 h-8 text-rose-400" />, color: 'hover:border-rose-500/50' },
    { id: 'ai-studio', title: 'AI Studio', icon: <Sparkles className="w-8 h-8 text-indigo-400" />, color: 'hover:border-indigo-500/50' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <header className="mb-12 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold text-white mb-2 tracking-tight"
        >
          PrivyAI Dashboard
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-white/50"
        >
          Secure, Intelligent, Private.
        </motion.p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <DashboardCard 
              title={card.title} 
              icon={card.icon} 
              onClick={() => onNavigate(card.id)}
              color={card.color}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
