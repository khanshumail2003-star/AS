import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowLeft, Image as ImageIcon, Wand2, Loader2, Download, RefreshCw } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { cn } from '../lib/utils';

interface AiStudioProps {
  onBack: () => void;
}

export default function AiStudio({ onBack }: AiStudioProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt.trim() }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
          }
        }
      });

      let imageFound = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          setGeneratedImage(`data:image/png;base64,${base64Data}`);
          imageFound = true;
          break;
        }
      }

      if (!imageFound) {
        setError("No image was generated. Please try a different prompt.");
      }
    } catch (err) {
      console.error('Generation Error:', err);
      setError("Failed to generate image. Please check your connection and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-black/20 rounded-3xl overflow-hidden border border-indigo-500/20 backdrop-blur-md">
      <header className="p-4 border-b border-indigo-500/20 flex items-center justify-between bg-indigo-500/5">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-indigo-500/10 rounded-full transition-colors text-indigo-400/70"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 rounded-xl">
            <Sparkles className="w-6 h-6 text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold text-white">AI Studio</h2>
        </div>
        <div className="w-10" />
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-bold text-white">Creative Playground</h3>
            <p className="text-white/50">Describe what you want to create and let PrivyAI bring it to life.</p>
          </div>

          <div className="relative group">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic city with neon lights and flying cars..."
              className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-6 text-white placeholder-white/20 focus:outline-none focus:border-indigo-500/50 transition-all resize-none"
            />
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="absolute bottom-4 right-4 flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:hover:bg-indigo-500 rounded-xl text-white font-bold transition-all shadow-lg shadow-indigo-500/20"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  <span>Generate</span>
                </>
              )}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="aspect-square w-full max-w-md mx-auto rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center justify-center space-y-4"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                  <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-indigo-400 animate-pulse" />
                </div>
                <p className="text-indigo-400 font-medium">Crafting your masterpiece...</p>
              </motion.div>
            ) : generatedImage ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <div className="aspect-square w-full max-w-md mx-auto rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-indigo-500/10 group relative">
                  <img 
                    src={generatedImage} 
                    alt="Generated AI Art" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button className="p-4 bg-white/20 hover:bg-white/30 rounded-2xl backdrop-blur-md text-white transition-all">
                      <Download className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={handleGenerate}
                      className="p-4 bg-white/20 hover:bg-white/30 rounded-2xl backdrop-blur-md text-white transition-all"
                    >
                      <RefreshCw className="w-6 h-6" />
                    </button>
                  </div>
                </div>
                <p className="text-center text-white/50 text-sm">Generated by PrivyAI Studio</p>
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-center"
              >
                {error}
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="aspect-square w-full max-w-md mx-auto rounded-3xl bg-white/5 border border-white/10 border-dashed flex flex-col items-center justify-center text-white/20 space-y-2"
              >
                <ImageIcon className="w-12 h-12" />
                <p>Your creation will appear here</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
