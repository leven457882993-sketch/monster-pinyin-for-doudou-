
import React, { useState } from 'react';
import { GameState, PinyinChar } from './types';
import { PINYIN_DATA } from './constants';
import StarBackground from './components/StarBackground';
import Button from './components/Button';
import LearnMode from './components/LearnMode';
import MonsterGame from './components/MonsterGame'; 
import Monster from './components/Monster';
import { Rocket, Utensils, ArrowRight, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [selectedChar, setSelectedChar] = useState<PinyinChar | null>(null);
  
  // Global State: Dragon Collection
  const [collectedDragons, setCollectedDragons] = useState(0);

  const initAudio = () => {
     // Browsers resume AudioContext on user gesture. 
  };

  const handleAddDragon = () => {
    setCollectedDragons(prev => Math.min(prev + 1, 10));
  };

  const handleRemoveDragon = () => {
    setCollectedDragons(prev => Math.max(prev - 1, 0));
  };

  const handleNewPlanet = () => {
    setCollectedDragons(0);
    // Optional: Increase difficulty or show a special transition here
  };

  const renderContent = () => {
    switch (gameState) {
      case GameState.MENU:
        return (
          <div className="flex flex-col items-center justify-center h-full z-10 relative space-y-8 px-4">
            
            {/* Title Section */}
            <div className="text-center animate-float mt-4">
              <div className="inline-block relative">
                 <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-red-500 drop-shadow-sm tracking-wider">
                  进化吧，<br/>小怪兽
                </h1>
                <Sparkles className="absolute -top-6 -right-6 text-yellow-400 animate-pulse" size={40} />
              </div>
              <p className="text-orange-200 mt-4 text-lg font-bold tracking-widest">EVOLVE, LITTLE MONSTER</p>
            </div>

            {/* Evolution Visual Display */}
            <div className="w-full max-w-3xl bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 flex items-center justify-around relative">
               <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-yellow-500/20 text-yellow-200 px-4 py-1 rounded-full text-sm font-bold border border-yellow-500/50">
                 目标：收集拼音，进化成龙！
               </div>
               
               {/* Stage 1: Small */}
               <div className="flex flex-col items-center opacity-80 scale-75">
                 <Monster state="idle" level={-1} />
                 <span className="mt-2 text-xs text-gray-400">幼年体</span>
               </div>

               <ArrowRight className="text-white/30" size={32} />

               {/* Stage 2: Normal */}
               <div className="flex flex-col items-center">
                 <Monster state="idle" level={0} />
                 <span className="mt-2 text-sm text-blue-200">成长期</span>
               </div>

               <ArrowRight className="text-white/30" size={32} />

               {/* Stage 3: Dragon */}
               <div className="flex flex-col items-center scale-110 drop-shadow-[0_0_15px_rgba(251,191,36,0.4)]">
                 <Monster state="idle" level={10} />
                 <span className="mt-4 text-base font-bold text-yellow-400">究极神龙</span>
               </div>
            </div>

            {/* Start Button */}
            <div className="w-full max-w-md pb-8">
              <Button 
                variant="success" 
                size="lg" 
                onClick={() => { initAudio(); setGameState(GameState.MONSTER_GAME); }}
                className="w-full h-24 text-2xl flex flex-row items-center justify-center gap-4 shadow-[0_0_30px_rgba(34,197,94,0.4)] border-b-8 border-green-700 hover:scale-105 active:scale-95 transition-transform"
              >
                <Rocket size={40} className="animate-bounce" />
                <div className="flex flex-col items-start">
                  <span className="font-black tracking-widest">开始进化</span>
                  <span className="text-sm font-normal opacity-90">Start Evolution</span>
                </div>
              </Button>
            </div>
          </div>
        );

      case GameState.LEARN_SELECT:
        // Kept for code compatibility, though currently unreachable from UI
        return (
          <div className="flex flex-col h-full z-10 relative p-4 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-white">选择一个拼音星球</h2>
              <Button variant="danger" size="sm" onClick={() => setGameState(GameState.MENU)}>返回主页</Button>
            </div>
            
            <div className="flex-1 overflow-y-auto pb-10 scrollbar-hide">
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {PINYIN_DATA.map((item) => (
                  <button
                    key={item.char}
                    onClick={() => {
                      setSelectedChar(item);
                      setGameState(GameState.LEARN_DETAIL);
                    }}
                    className="aspect-square bg-white/10 backdrop-blur hover:bg-white/20 rounded-3xl border-2 border-white/20 flex flex-col items-center justify-center transition-transform hover:scale-105 active:scale-95 group"
                  >
                    <span className="text-4xl font-bold text-white group-hover:text-yellow-300">{item.char}</span>
                    <span className="text-xs text-gray-300 mt-1 uppercase opacity-50">{item.type}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case GameState.LEARN_DETAIL:
        return selectedChar ? (
          <LearnMode 
            char={selectedChar} 
            onBack={() => setGameState(GameState.LEARN_SELECT)} 
          />
        ) : null;

      case GameState.MONSTER_GAME:
        return (
          <MonsterGame 
            onExit={() => setGameState(GameState.MENU)}
            collectedDragons={collectedDragons}
            onAddDragon={handleAddDragon}
            onRemoveDragon={handleRemoveDragon}
            onNewPlanet={handleNewPlanet}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden">
      <StarBackground />
      {renderContent()}
    </div>
  );
};

export default App;
