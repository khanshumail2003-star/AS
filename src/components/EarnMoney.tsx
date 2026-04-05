import React from 'react';
import { motion } from 'motion/react';
import { DollarSign, ArrowLeft, TrendingUp, Gift, Briefcase, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

interface EarnMoneyProps {
  onBack: () => void;
}

export default function EarnMoney({ onBack }: EarnMoneyProps) {
  const opportunities = [
    { title: 'AI Training', icon: <Zap className="w-6 h-6" />, color: 'bg-amber-500/20 text-amber-400' },
    { title: 'Data Labeling', icon: <TrendingUp className="w-6 h-6" />, color: 'bg-emerald-500/20 text-emerald-400' },
    { title: 'Freelance AI', icon: <Briefcase className="w-6 h-6" />, color: 'bg-blue-500/20 text-blue-400' },
    { title: 'Referral Program', icon: <Gift className="w-6 h-6" />, color: 'bg-rose-500/20 text-rose-400' },
  ];

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-black/20 rounded-3xl overflow-hidden border border-amber-500/20 backdrop-blur-md">
      <header className="p-4 border-b border-amber-500/20 flex items-center justify-between bg-amber-500/5">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-amber-500/10 rounded-full transition-colors text-amber-400/70"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/20 rounded-xl">
            <DollarSign className="w-6 h-6 text-amber-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Earn Money</h2>
        </div>
        <div className="w-10" />
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {opportunities.map((opp, index) => (
            <motion.div
              key={opp.title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all cursor-pointer group"
            >
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", opp.color)}>
                {opp.icon}
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{opp.title}</h3>
              <p className="text-sm text-white/50">Monetize your AI skills and contribute to the PrivyAI ecosystem.</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 p-8 rounded-3xl bg-gradient-to-br from-amber-500/20 to-emerald-500/20 border border-white/10 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">Start Earning Today!</h3>
          <p className="text-white/70 mb-6">Join thousands of users who are already earning by participating in our AI training programs.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <button className="px-8 py-4 bg-amber-500 text-black font-bold rounded-2xl hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20">
              Apply Now
            </button>
            <button className="px-8 py-4 bg-white/10 text-white font-bold rounded-2xl hover:bg-white/20 transition-all border border-white/10">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
