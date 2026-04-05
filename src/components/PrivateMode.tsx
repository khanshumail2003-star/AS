import React, { useState } from 'react';
import { motion } from 'motion/react';
import { EyeOff, ArrowLeft, Shield, Ghost, Fingerprint, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface PrivateModeProps {
  onBack: () => void;
}

export default function PrivateMode({ onBack }: PrivateModeProps) {
  const [settings, setSettings] = useState({
    incognito: true,
    biometric: false,
    autoDelete: true,
    vpn: false,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const options = [
    { id: 'incognito', title: 'Incognito Browsing', icon: <Ghost className="w-6 h-6" />, color: 'text-rose-400', description: 'Your history and data are not saved.' },
    { id: 'biometric', title: 'Biometric Lock', icon: <Fingerprint className="w-6 h-6" />, color: 'text-blue-400', description: 'Require fingerprint or face ID to access.' },
    { id: 'autoDelete', title: 'Auto-Delete Messages', icon: <Trash2 className="w-6 h-6" />, color: 'text-amber-400', description: 'Messages are deleted after 24 hours.' },
    { id: 'vpn', title: 'PrivyAI VPN', icon: <Shield className="w-6 h-6" />, color: 'text-emerald-400', description: 'Mask your IP and browse securely.' },
  ];

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-black/20 rounded-3xl overflow-hidden border border-rose-500/20 backdrop-blur-md">
      <header className="p-4 border-b border-rose-500/20 flex items-center justify-between bg-rose-500/5">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-rose-500/10 rounded-full transition-colors text-rose-400/70"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-rose-500/20 rounded-xl">
            <EyeOff className="w-6 h-6 text-rose-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Private Mode</h2>
        </div>
        <div className="w-10" />
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="space-y-6">
          {options.map((option, index) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => toggleSetting(option.id as keyof typeof settings)}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-4">
                <div className={cn("p-3 rounded-xl bg-white/5 group-hover:bg-white/10 transition-colors", option.color)}>
                  {option.icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{option.title}</h3>
                  <p className="text-sm text-white/50">{option.description}</p>
                </div>
              </div>
              <div className="text-white/70">
                {settings[option.id as keyof typeof settings] ? (
                  <ToggleRight className="w-10 h-10 text-rose-500" />
                ) : (
                  <ToggleLeft className="w-10 h-10 text-white/20" />
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 p-8 rounded-3xl bg-rose-500/10 border border-rose-500/20 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-rose-400" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Privacy is our Priority</h3>
          <p className="text-white/70">PrivyAI uses military-grade encryption to ensure your data stays yours. No tracking, no ads, no compromises.</p>
        </div>
      </div>
    </div>
  );
}
