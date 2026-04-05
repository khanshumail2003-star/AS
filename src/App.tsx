/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { auth, onAuthStateChanged, User } from './lib/firebase';
import Dashboard from './components/Dashboard';
import AiAdvisor from './components/AiAdvisor';
import SecureChat from './components/SecureChat';
import StudentHub from './components/StudentHub';
import EarnMoney from './components/EarnMoney';
import PrivateMode from './components/PrivateMode';
import AiStudio from './components/AiStudio';
import Login from './components/Login';
import { Loader2 } from 'lucide-react';

type Screen = 'login' | 'dashboard' | 'ai-advisor' | 'secure-chat' | 'student-hub' | 'earn-money' | 'private-mode' | 'ai-studio';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const renderScreen = () => {
    if (!isAuthReady) {
      return (
        <div className="h-screen flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-white/50 text-sm uppercase tracking-widest font-bold">Initializing Secure Session</p>
        </div>
      );
    }

    if (!user) {
      return <Login onLogin={() => {}} />; // Login component handles its own success via auth state
    }

    switch (currentScreen) {
      case 'dashboard':
        return <Dashboard onNavigate={(screen) => setCurrentScreen(screen as Screen)} />;
      case 'ai-advisor':
        return <AiAdvisor onBack={() => setCurrentScreen('dashboard')} />;
      case 'secure-chat':
        return <SecureChat onBack={() => setCurrentScreen('dashboard')} />;
      case 'student-hub':
        return <StudentHub onBack={() => setCurrentScreen('dashboard')} />;
      case 'earn-money':
        return <EarnMoney onBack={() => setCurrentScreen('dashboard')} />;
      case 'private-mode':
        return <PrivateMode onBack={() => setCurrentScreen('dashboard')} />;
      case 'ai-studio':
        return <AiStudio onBack={() => setCurrentScreen('dashboard')} />;
      default:
        return <Dashboard onNavigate={(screen) => setCurrentScreen(screen as Screen)} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-blue-500/30 overflow-hidden relative">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full animate-pulse delay-700" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-emerald-600/5 blur-[100px] rounded-full animate-pulse delay-1000" />
      </div>

      <main className="relative z-10 h-screen flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={isAuthReady ? (user ? currentScreen : 'login') : 'loading'}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="flex-1 h-full overflow-hidden py-4 px-4 sm:py-8 sm:px-6"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer / Status Bar */}
      <footer className="fixed bottom-4 left-0 right-0 flex justify-center pointer-events-none z-20">
        <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-[10px] text-white/30 uppercase tracking-[0.2em] font-bold">
          PrivyAI v1.0.0 • {user ? `Secure Connection: ${user.email}` : 'Waiting for Authentication'}
        </div>
      </footer>
    </div>
  );
}



