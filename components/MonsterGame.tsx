
import React, { useState, useEffect, useRef } from 'react';
import { PINYIN_DATA, PINYIN_PRONUNCIATION_MAP } from '../constants';
import { generateMonsterReaction } from '../services/geminiService';
import { playText } from '../services/audioService';
import Monster from './Monster';
import Button from './Button';
import { ArrowLeft, Utensils, Ear, Flame, Trophy } from 'lucide-react';

interface MonsterGameProps {
  onExit: () => void;
  collectedDragons: number;
  onAddDragon: () => void;
  onRemoveDragon: () => void;
  onNewPlanet: () => void;
}

interface FoodItem {
  id: number;
  char: string;
  x: number; // percentage 0-100
  speed: number;
  isCorrect: boolean;
  colorBg: string; 
  status: 'moving' | 'eating';
}

const MonsterGame: React.FC<MonsterGameProps> = ({ 
  onExit, 
  collectedDragons, 
  onAddDragon, 
  onRemoveDragon,
  onNewPlanet
}) => {
  const [targetChar, setTargetChar] = useState(PINYIN_DATA[0]);
  const [monsterState, setMonsterState] = useState<'idle' | 'waiting' | 'eating' | 'yuck'>('idle');
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [score, setScore] = useState(0);
  const [feedbackText, setFeedbackText] = useState<string>("");
  const [showTargetVisual, setShowTargetVisual] = useState(false);
  const [currentHint, setCurrentHint] = useState<string>("");
  
  // Evolution State
  const [level, setLevel] = useState(0); 
  const [gameOver, setGameOver] = useState<'win' | 'lose' | 'planet_success' | null>(null);

  const animationRef = useRef<number>(0);
  const lastSpawnTime = useRef<number>(0);
  const roundActive = useRef<boolean>(false);
  const sinceLastTargetRef = useRef<number>(0);
  const targetCharRef = useRef(PINYIN_DATA[0]);

  const PLATE_COLORS = [
    'bg-red-100 border-red-200',
    'bg-orange-100 border-orange-200',
    'bg-green-100 border-green-200',
    'bg-blue-100 border-blue-200',
    'bg-purple-100 border-purple-200',
  ];

  const getLevelFromScore = (currentScore: number) => {
    // Score 10 handled separately (Evolution)
    if (currentScore >= 5) return 1;   
    if (currentScore <= -5) return -1; 
    return 0;                          
  };

  // --- Game Logic ---

  const startRound = () => {
    const randomIdx = Math.floor(Math.random() * PINYIN_DATA.length);
    const newTarget = PINYIN_DATA[randomIdx];
    
    setTargetChar(newTarget);
    targetCharRef.current = newTarget; 
    
    setMonsterState('waiting');
    setFeedbackText("");
    setShowTargetVisual(false);
    sinceLastTargetRef.current = 0;
    setFoods([]); 
    roundActive.current = true;

    announceCraving(newTarget.char);
  };

  const announceCraving = (char: string) => {
    const phoneticChar = PINYIN_PRONUNCIATION_MAP[char] || char;
    // Show visual hint for pronunciation
    setCurrentHint(phoneticChar);
    
    const prompts = [`我要吃 ${phoneticChar}`, `请给我 ${phoneticChar}`];
    playText(prompts[Math.floor(Math.random() * prompts.length)]);
  };

  const spawnFood = () => {
    const id = Date.now();
    let isTarget = Math.random() > 0.5; 

    if (sinceLastTargetRef.current >= 3) {
      isTarget = true;
    }

    if (isTarget) {
      sinceLastTargetRef.current = 0; 
    } else {
      sinceLastTargetRef.current += 1; 
    }
    
    const currentTarget = targetCharRef.current;
    let char = currentTarget.char;

    if (!isTarget) {
      let wrongChar = '';
      do {
         wrongChar = PINYIN_DATA[Math.floor(Math.random() * PINYIN_DATA.length)].char;
      } while (wrongChar === currentTarget.char);
      char = wrongChar;
    }

    const newFood: FoodItem = {
      id,
      char,
      x: 100, 
      speed: 0.06 + Math.random() * 0.04, 
      isCorrect: char === currentTarget.char,
      colorBg: PLATE_COLORS[Math.floor(Math.random() * PLATE_COLORS.length)],
      status: 'moving'
    };

    setFoods(prev => [...prev, newFood]);
  };

  const update = (timestamp: number) => {
    // Even if round is inactive, we might want to animate eating food
    // but for now let's keep moving items unless gameover
    if (gameOver) return;

    if (roundActive.current && timestamp - lastSpawnTime.current > 1200) { 
      spawnFood();
      lastSpawnTime.current = timestamp;
    }

    setFoods(prev => {
      return prev
        .map(f => {
          if (f.status === 'eating') return f; // Don't move eating food normally
          return { ...f, x: f.x - f.speed };
        })
        .filter(f => f.x > -15 || f.status === 'eating'); // Keep eating food for animation
    });

    animationRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    startRound();
    animationRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationRef.current);
  }, []);

  const handleFeed = async (food: FoodItem) => {
    if (!roundActive.current || gameOver) return;
    if (monsterState === 'yuck') return;

    if (food.char === targetChar.char) {
      // --- CORRECT ---
      roundActive.current = false; 
      setMonsterState('eating');
      setShowTargetVisual(true);
      
      // Mark food as eating to trigger CSS animation
      setFoods(prev => prev.map(f => f.id === food.id ? { ...f, status: 'eating' } : f));

      const newScore = score + 1;
      setScore(newScore);

      // EVOLUTION CHECK (Score 10)
      if (newScore >= 10) {
        playText("太棒了！怪兽进化成龙啦！");
        setLevel(10); // Dragon Mode
        
        setTimeout(() => {
           onAddDragon();
           
           // Check if we hit 10 Dragons (Win Planet)
           if (collectedDragons + 1 >= 10) {
             setGameOver('planet_success');
           } else {
             // Reset for next dragon
             setScore(0);
             setLevel(0);
             playText("我们开始养下一只小怪兽吧！");
             startRound();
           }
        }, 3000);
        return;
      }

      // Standard Level Up Check
      const prevLevel = level;
      const newLevel = getLevelFromScore(newScore);
      if (newLevel > prevLevel) {
        playText("哇！我要进化啦！");
      } else {
        const reaction = await generateMonsterReaction(food.char);
        setFeedbackText(reaction);
        playText(`哇！${reaction}`);
      }
      setLevel(newLevel);

      // Remove food after animation
      setTimeout(() => {
        setFoods(prev => prev.filter(f => f.id !== food.id));
        startRound();
      }, 600); 

    } else {
      // --- WRONG ---
      setMonsterState('yuck');
      const newScore = score - 1;
      setScore(newScore);

      // FAILURE CHECK (Score -10)
      if (newScore <= -10) {
        if (collectedDragons > 0) {
           // SAVE ME: Sacrifice a dragon
           playText("哎呀！一条龙飞回大自然了。");
           onRemoveDragon();
           setScore(0);
           setLevel(0);
           setFeedbackText("失去一条龙...");
           setTimeout(() => {
             setMonsterState('waiting');
             setFeedbackText("");
           }, 3000);
        } else {
           // GAME OVER
           setTimeout(() => setGameOver('lose'), 1000);
        }
        return;
      }

      // Standard Level Down Check
      const prevLevel = level;
      const newLevel = getLevelFromScore(newScore);
      
      const wrongPhonetic = PINYIN_PRONUNCIATION_MAP[food.char] || food.char;
      const targetPhonetic = PINYIN_PRONUNCIATION_MAP[targetChar.char] || targetChar.char;

      if (newLevel < prevLevel) {
        playText("呜呜，我变弱了...");
      } else {
        playText(`这是 ${wrongPhonetic}。我要吃 ${targetPhonetic}。`);
      }
      setLevel(newLevel);
      setFeedbackText(`这是 ${wrongPhonetic}`);
      setCurrentHint(wrongPhonetic); // Show hint for what they actually clicked
      
      setFoods(prev => prev.filter(f => f.id !== food.id));
      
      setTimeout(() => {
        setMonsterState('waiting');
        setFeedbackText("");
        // Re-announce target
        setCurrentHint(targetPhonetic);
      }, 3000);
    }
  };

  const replaySound = () => {
     const phoneticChar = PINYIN_PRONUNCIATION_MAP[targetChar.char] || targetChar.char;
     setCurrentHint(phoneticChar);
     playText(phoneticChar);
  };

  // --- Special Screens ---

  if (gameOver === 'planet_success') {
     return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-slate-900 relative z-50 p-8 text-center">
        <Trophy size={100} className="text-yellow-400 animate-bounce mb-4" />
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-red-500 mb-4">
          星际传说！
        </h1>
        <p className="text-white text-xl mb-8">你集齐了10条神龙！飞向下一个星球！</p>
        <Button onClick={onNewPlanet} size="lg" variant="primary">出发！🚀</Button>
      </div>
     );
  }

  if (gameOver === 'lose') {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-slate-900 relative z-50 p-8 text-center">
        <Monster state="idle" level={-2} />
        <h1 className="text-4xl font-bold text-gray-400 mt-8 mb-4">任务失败</h1>
        <p className="text-white text-xl mb-8">没有龙可以守护你了...</p>
        <Button onClick={() => window.location.reload()} size="lg" variant="secondary">重新开始</Button>
      </div>
    );
  }

  // Progress Dots
  const progressCount = Math.abs(score) % 5;
  
  return (
    <div 
      className="flex flex-col h-full w-full overflow-hidden relative select-none bg-slate-900/50"
      style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', overflow: 'hidden', position: 'relative', backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
    >
      {/* Header UI */}
      <div 
        className="absolute top-0 left-0 w-full z-30 bg-gradient-to-b from-black/60 to-transparent pt-2 pb-8 px-4 flex justify-between items-start"
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', zIndex: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '0.5rem 1rem 2rem 1rem' }}
      >
        
        {/* Left: Exit & Current Score */}
        <div className="flex flex-col gap-2" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Button variant="secondary" size="sm" onClick={onExit} className="w-24">
            <ArrowLeft className="mr-2" size={16} /> 离开
          </Button>
          <div className="bg-white/20 backdrop-blur rounded-full px-4 py-1 flex items-center gap-2 text-white text-sm font-medium border border-white/10 w-fit">
            <Utensils size={14} />
            <span>本局积分: {score} / 10</span>
          </div>
        </div>

        {/* Center: Evolution Progress Bar */}
        <div className="flex flex-col items-center pt-2" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '0.5rem' }}>
          <span className="text-white/70 text-xs mb-1">进化能量</span>
          <div className="flex gap-1" style={{ display: 'flex', gap: '0.25rem' }}>
           {Array.from({ length: 5 }).map((_, i) => {
              const isActive = i < progressCount;
              let colorClass = 'bg-gray-600 opacity-30';
              if (isActive) {
                if (score > 0) colorClass = 'bg-green-400 shadow-[0_0_8px_#4ade80] opacity-100';
                else if (score < 0) colorClass = 'bg-red-400 shadow-[0_0_8px_#f87171] opacity-100';
              }
              return <div key={i} className={`w-6 h-2 rounded-full transition-all duration-300 ${colorClass}`} style={{ width: '1.5rem', height: '0.5rem', borderRadius: '9999px' }} />;
           })}
          </div>
        </div>

        {/* Right: Dragon Pen (Collection) */}
        <div 
          className="bg-black/40 border border-yellow-500/30 rounded-xl p-2 flex flex-col items-center min-w-[140px]"
          style={{ backgroundColor: 'rgba(0,0,0,0.4)', border: '1px solid rgba(234, 179, 8, 0.3)', borderRadius: '0.75rem', padding: '0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '140px' }}
        >
           <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm mb-2" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#facc15', fontWeight: 'bold', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
             <Flame size={16} />
             <span>龙圈 ({collectedDragons}/10)</span>
           </div>
           <div className="grid grid-cols-5 gap-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '0.5rem' }}>
             {Array.from({ length: 10 }).map((_, i) => (
               <div 
                 key={i} 
                 className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${
                   i < collectedDragons 
                   ? 'bg-red-900/50 border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)] scale-110' 
                   : 'bg-gray-800/50 border-gray-700 opacity-50'
                 }`}
                 style={{ width: '2rem', height: '2rem', borderRadius: '0.5rem', border: i < collectedDragons ? '2px solid #facc15' : '2px solid #374151', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: i < collectedDragons ? 'rgba(127, 29, 29, 0.5)' : 'rgba(31, 41, 55, 0.5)' }}
               >
                 {/* Custom Dragon Head Icon */}
                  <svg width="20" height="20" viewBox="0 0 24 24" fill={i < collectedDragons ? "#FCD34D" : "#9CA3AF"}>
                    <path d="M19 5C19 5 17 2 12 2C7 2 5 5 5 5L9 2V9L5 12V18C5 20 7 22 12 22C17 22 19 20 19 18V12L15 9V2L19 5Z" stroke={i < collectedDragons ? "#B45309" : "#4B5563"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    {i < collectedDragons && (
                      <>
                        <circle cx="9" cy="14" r="1" fill="black" />
                        <circle cx="15" cy="14" r="1" fill="black" />
                      </>
                    )}
                  </svg>
               </div>
             ))}
           </div>
        </div>
      </div>

      {/* Center Stage */}
      <div 
        className="flex-1 flex flex-col items-center justify-center relative z-10 mt-16"
        style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 10, marginTop: '4rem' }}
      >
         
         {/* Target Bubble */}
         <div 
            onClick={replaySound}
            className={`
              absolute top-0
              bg-white border-4 rounded-full w-28 h-28 flex items-center justify-center cursor-pointer shadow-xl
              transition-all duration-300 hover:scale-105 active:scale-95
              ${showTargetVisual ? 'border-green-400 animate-bounce' : 'border-blue-500 animate-float'}
            `}
            style={{ position: 'absolute', top: 0, width: '7rem', height: '7rem', backgroundColor: 'white', borderRadius: '9999px', border: showTargetVisual ? '4px solid #4ade80' : '4px solid #3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
         >
            {showTargetVisual ? (
              <span className="text-6xl font-bold text-green-600" style={{ fontSize: '3.75rem', fontWeight: 'bold', color: '#16a34a' }}>{targetChar.char}</span>
            ) : (
              <div className="flex flex-col items-center animate-pulse" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Ear size={40} className="text-blue-500" color="#3b82f6" />
                <span className="text-xs text-blue-400 font-bold mt-1" style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 'bold', marginTop: '0.25rem' }}>听一听</span>
              </div>
            )}
            <div className={`absolute -bottom-2 w-4 h-4 bg-white border-r-4 border-b-4 rotate-45 ${showTargetVisual ? 'border-green-400' : 'border-blue-500'}`} style={{ position: 'absolute', bottom: '-0.5rem', width: '1rem', height: '1rem', backgroundColor: 'white', borderRight: showTargetVisual ? '4px solid #4ade80' : '4px solid #3b82f6', borderBottom: showTargetVisual ? '4px solid #4ade80' : '4px solid #3b82f6', transform: 'rotate(45deg)' }}></div>
         </div>

         {/* Chinese Hint Display */}
         <div 
           className="absolute z-30 bg-black/40 text-yellow-200 px-4 py-1 rounded-full text-lg font-bold border border-white/10 backdrop-blur-md transition-all duration-500"
           style={{ 
             position: 'absolute', 
             top: '8.5rem', 
             opacity: currentHint ? 1 : 0, 
             transform: currentHint ? 'translateY(0)' : 'translateY(-10px)'
           }}
         >
           {currentHint}
         </div>
         
         <div className="mt-28 transition-all" style={{ marginTop: '7rem' }}>
            <Monster state={monsterState} level={level} />
         </div>

         <div className="h-12 mt-4 flex justify-center items-center" style={{ height: '3rem', marginTop: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
           {feedbackText && (
             <div className="bg-white/90 text-indigo-900 px-6 py-2 rounded-2xl font-bold shadow-lg animate-bounce text-xl border-2 border-indigo-200" style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: '#312e81', padding: '0.5rem 1.5rem', borderRadius: '1rem', fontWeight: 'bold', fontSize: '1.25rem', border: '2px solid #c7d2fe' }}>
               {feedbackText}
             </div>
           )}
         </div>
      </div>

      {/* Conveyor Belt */}
      <div 
        className="h-44 relative w-full overflow-hidden z-20 flex items-center"
        style={{ height: '11rem', position: 'relative', width: '100%', overflow: 'hidden', zIndex: 20, display: 'flex', alignItems: 'center' }}
      >
        <div className="absolute inset-x-0 bottom-0 h-20 bg-[#2a2a35] border-t-4 border-[#3f3f4f]" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '5rem', backgroundColor: '#2a2a35', borderTop: '4px solid #3f3f4f' }}></div>
        <div className="absolute inset-x-0 bottom-10 h-2 bg-black/20" style={{ position: 'absolute', bottom: '2.5rem', left: 0, right: 0, height: '0.5rem', backgroundColor: 'rgba(0,0,0,0.2)' }}></div>

        {foods.map(food => (
          <div
            key={food.id}
            onClick={() => handleFeed(food)}
            style={{ 
              left: food.status === 'eating' ? '50%' : `${food.x}%`, 
              bottom: food.status === 'eating' ? '50%' : '1rem',
              position: 'absolute', 
              cursor: 'pointer',
              transition: food.status === 'eating' ? 'all 0.5s ease-in-out' : 'transform 0.1s',
              transform: food.status === 'eating' ? 'translate(-50%, -50%) scale(0.2) rotate(360deg)' : 'none',
              opacity: food.status === 'eating' ? 0 : 1
            }}
            className="absolute cursor-pointer transition-transform hover:scale-110 active:scale-95 touch-manipulation"
          >
            <div 
              className={`w-20 h-20 rounded-full border-4 flex items-center justify-center shadow-xl backdrop-blur-md ${food.colorBg}`}
              style={{ width: '5rem', height: '5rem', borderRadius: '9999px', border: '4px solid', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white' }}
            >
               <span className="text-4xl font-bold text-slate-800 pb-1" style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#1e293b', paddingBottom: '0.25rem' }}>{food.char}</span>
            </div>
            <div className="absolute top-2 left-4 w-6 h-3 bg-white/30 rounded-full -rotate-12" style={{ position: 'absolute', top: '0.5rem', left: '1rem', width: '1.5rem', height: '0.75rem', backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: '9999px', transform: 'rotate(-12deg)' }}></div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-12 h-2 bg-black/50 rounded-full blur-sm" style={{ position: 'absolute', bottom: '-0.5rem', left: '50%', transform: 'translateX(-50%)', width: '3rem', height: '0.5rem', backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: '9999px', filter: 'blur(4px)' }}></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MonsterGame;
