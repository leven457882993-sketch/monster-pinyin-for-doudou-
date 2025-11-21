import React, { useState, useEffect } from 'react';
import { PINYIN_DATA, PINYIN_PRONUNCIATION_MAP } from '../constants';
import { playText } from '../services/audioService';
import Button from './Button';
import { Star, Check, X, Trophy, Volume2 } from 'lucide-react';

interface QuizGameProps {
  onExit: () => void;
}

const QuizGame: React.FC<QuizGameProps> = ({ onExit }) => {
  const [score, setScore] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);
  const [targetChar, setTargetChar] = useState(PINYIN_DATA[0]);
  const [options, setOptions] = useState<string[]>([]);
  const [status, setStatus] = useState<'guessing' | 'correct' | 'wrong'>('guessing');
  const [showVictory, setShowVictory] = useState(false);
  
  // Game Config
  const TOTAL_QUESTIONS = 5;

  const generateNewQuestion = () => {
    const randomIndex = Math.floor(Math.random() * PINYIN_DATA.length);
    const correct = PINYIN_DATA[randomIndex];
    setTargetChar(correct);
    
    // Generate 3 distinct distractors
    const opts = new Set<string>();
    opts.add(correct.char);
    while (opts.size < 4) {
      const random = PINYIN_DATA[Math.floor(Math.random() * PINYIN_DATA.length)].char;
      opts.add(random);
    }
    // Shuffle
    setOptions(Array.from(opts).sort(() => Math.random() - 0.5));
    setStatus('guessing');
  };

  useEffect(() => {
    generateNewQuestion();
  }, []);

  useEffect(() => {
    if (status === 'guessing') {
      playQuestionAudio();
    }
  }, [targetChar, status]);

  const playQuestionAudio = () => {
    // Simple prompt for quiz, using map for correct pronunciation
    const charText = PINYIN_PRONUNCIATION_MAP[targetChar.char] || targetChar.char;
    const text = `请找出拼音: ${charText}`;
    playText(text);
  };

  const handleOptionClick = (option: string) => {
    if (status !== 'guessing') return;

    if (option === targetChar.char) {
      setStatus('correct');
      setScore(s => s + 1);
      // CSS confetti or celebration logic would go here if needed
      setTimeout(nextRound, 1500);
    } else {
      setStatus('wrong');
      setTimeout(() => setStatus('guessing'), 1000);
    }
  };

  const nextRound = () => {
    if (questionCount + 1 >= TOTAL_QUESTIONS) {
      setShowVictory(true);
      playText("恭喜你，完成了探险任务！");
    } else {
      setQuestionCount(c => c + 1);
      generateNewQuestion();
    }
  };

  if (showVictory) {
    return (
      <div className="flex flex-col items-center justify-center h-full z-10 relative p-6 text-center">
        <Trophy size={80} className="text-yellow-400 mb-6 animate-bounce" />
        <h2 className="text-4xl font-bold text-white mb-4">任务完成!</h2>
        <p className="text-2xl text-blue-200 mb-8">你收集了 {score} 颗能量星星!</p>
        <div className="flex gap-4">
           <Button onClick={onExit} variant="secondary">返回主菜单</Button>
           <Button onClick={() => window.location.reload()} variant="primary">再玩一次</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-4 z-10 relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 bg-black/20 p-4 rounded-2xl backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Star className="text-yellow-400 fill-yellow-400" />
          <span className="text-2xl font-bold text-white">{score}</span>
        </div>
        <div className="text-xl font-bold text-blue-200">
          关卡 {questionCount + 1} / {TOTAL_QUESTIONS}
        </div>
        <Button size="sm" variant="secondary" onClick={playQuestionAudio}>
          <Volume2 size={20} />
        </Button>
      </div>

      {/* Question Area */}
      <div className="flex-1 flex flex-col items-center justify-center">
         <h2 className="text-3xl text-white font-bold mb-12 text-center animate-pulse">
           哪个是 <span className="text-yellow-300 text-5xl mx-2">{targetChar.char}</span> ?
         </h2>

         <div className="grid grid-cols-2 gap-6 w-full max-w-md">
           {options.map((opt, idx) => (
             <button
               key={idx}
               onClick={() => handleOptionClick(opt)}
               disabled={status !== 'guessing'}
               className={`
                 aspect-square rounded-3xl text-5xl font-bold shadow-lg transition-all transform hover:scale-105 active:scale-95
                 flex items-center justify-center relative overflow-hidden
                 ${status === 'guessing' ? 'bg-white text-indigo-900 hover:bg-indigo-50' : ''}
                 ${status === 'correct' && opt === targetChar.char ? 'bg-green-500 text-white ring-4 ring-green-300 scale-110' : ''}
                 ${status === 'wrong' && opt !== targetChar.char ? 'bg-gray-300 text-gray-500 opacity-50' : ''}
                 ${status === 'wrong' && opt === targetChar.char ? 'bg-white text-indigo-900' : ''} 
               `}
             >
               {opt}
               {status === 'correct' && opt === targetChar.char && (
                 <div className="absolute inset-0 flex items-center justify-center bg-green-500/20">
                   <Check size={60} className="text-white animate-bounce" />
                 </div>
               )}
               {status === 'wrong' && opt !== targetChar.char && ( // The clicked wrong one usually highlights, but here we dim logic
                  <span/>
               )}
             </button>
           ))}
         </div>
      </div>

      <div className="mt-auto pt-8 flex justify-center">
        <Button variant="danger" onClick={onExit} className="bg-white/10 border-transparent hover:bg-white/20">
          <X className="mr-2" size={20} /> 退出任务
        </Button>
      </div>
    </div>
  );
};

export default QuizGame;