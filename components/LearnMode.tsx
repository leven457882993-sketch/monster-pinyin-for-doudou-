
import React, { useState, useEffect } from 'react';
import { PinyinChar, AIContentResponse, AudioStatus } from '../types';
import { generatePinyinContent } from '../services/geminiService';
import { playText } from '../services/audioService';
import Button from './Button';
import { Volume2, ArrowLeft, Sparkles } from 'lucide-react';

interface LearnModeProps {
  char: PinyinChar;
  onBack: () => void;
}

const LearnMode: React.FC<LearnModeProps> = ({ char, onBack }) => {
  const [content, setContent] = useState<AIContentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [audioStatus, setAudioStatus] = useState<AudioStatus>('idle');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const data = await generatePinyinContent(char.char);
      setContent(data);
      setLoading(false);
    };
    
    fetchData();
  }, [char]);

  const handlePlaySound = () => {
    if (!content) return;
    
    setAudioStatus('playing');
    // Read the pinyin, then the word, then the sentence
    const textToRead = `${char.char}。 ${content.word}。 ${content.sentence}`;
    
    playText(textToRead);
    
    // Reset button state after a short delay
    setTimeout(() => setAudioStatus('idle'), 2000); 
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto p-4 relative z-10">
      <div className="flex justify-between items-center mb-6">
        <Button variant="secondary" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-2" /> 返回
        </Button>
        <div className="text-xl font-bold text-purple-200 bg-purple-900/50 px-4 py-1 rounded-full">
          学习卡片
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {/* Main Card */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 w-full text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400"></div>
          
          <div className="mb-6">
            <h1 className="text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-orange-500 drop-shadow-lg animate-float inline-block">
              {char.char}
            </h1>
            <p className="text-gray-300 text-lg mt-2">{char.type === 'initial' ? '声母 (Initial)' : '韵母 (Final)'}</p>
          </div>

          {loading ? (
            <div className="h-32 flex flex-col items-center justify-center space-y-2">
              <div className="w-10 h-10 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-blue-200 text-sm animate-pulse">AI 老师正在思考...</p>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-black/20 rounded-2xl p-4">
                <div className="text-6xl mb-2 animate-bounce-slow">{content?.emoji}</div>
                <h2 className="text-3xl font-bold text-white mb-1">{content?.word}</h2>
              </div>
              
              <div className="bg-indigo-900/40 rounded-xl p-4 border border-indigo-500/30">
                <p className="text-lg text-indigo-100 font-medium">
                  "{content?.sentence}"
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="mt-8 w-full max-w-xs">
          <Button 
            variant="success" 
            size="lg" 
            onClick={handlePlaySound} 
            disabled={loading}
            className="w-full relative overflow-hidden group"
          >
             <>
               <Volume2 className={`mr-3 ${audioStatus === 'playing' ? 'animate-pulse' : ''}`} size={28} />
               听一听
             </>
             {/* Shiny effect */}
             <div className="absolute top-0 -left-full w-1/2 h-full bg-white/20 skew-x-[-20deg] group-hover:animate-[shine_1.5s_infinite]" />
          </Button>
        </div>
      </div>
      
      <div className="text-center mt-4 text-white/40 text-sm flex justify-center items-center gap-2">
        <Sparkles size={14} /> 
        <span>内容由 Google Gemini AI 生成</span>
      </div>
    </div>
  );
};

export default LearnMode;
