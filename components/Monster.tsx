
import React from 'react';

interface MonsterProps {
  state: 'idle' | 'eating' | 'yuck' | 'waiting';
  level: number; // -2 to 3, or 10 for Dragon
}

const Monster: React.FC<MonsterProps> = ({ state, level }) => {
  const isEating = state === 'eating';
  const isYuck = state === 'yuck';
  const isWaiting = state === 'waiting';

  // Level configurations
  const isWeak = level < 0;
  const isNormal = level === 0;
  const isStrong = level === 1;
  const isSuper = level >= 2 && level < 10;
  const isDragon = level >= 10;

  // Dynamic Styles based on Level
  let baseScale = 1;
  if (isWeak) baseScale = 0.8;
  if (isStrong) baseScale = 1.2;
  if (isSuper) baseScale = 1.4;
  if (isDragon) baseScale = 1.5;

  // Apply state-based scale bump
  const finalScale = isEating ? baseScale * 1.1 : baseScale;

  // Colors
  const getBodyColor = () => {
    if (isWeak) return "#A3E635"; // Sickly Green
    if (isStrong) return "#F87171"; // Angry Red/Orange
    if (isSuper) return "#FBBF24"; // Golden
    if (isDragon) return "url(#dragonGradient)"; // Dragon Red/Gold
    if (isYuck) return "#84CC16"; // Yuck green override
    return "url(#bodyGradient)"; // Default Purple
  };

  return (
    <div 
      className="relative transition-all duration-500 select-none flex flex-col items-center justify-center"
      style={{ transform: `scale(${finalScale})` }}
    >
      {/* Monster Container */}
      <div className={isWaiting ? "animate-breathe" : ""}>
        <svg width="300" height="300" viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg">
          
          {/* DRAGON WINGS (Behind body) */}
          {isDragon && (
            <g className="animate-[float_3s_ease-in-out_infinite]">
              <path d="M40 100 Q-10 40 60 60 L80 90 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="4" />
              <path d="M220 100 Q270 40 200 60 L180 90 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="4" />
            </g>
          )}

          {/* Super Level: Aura */}
          {(isSuper || isDragon) && !isDragon && (
            <path d="M0 100 Q-20 40 60 60" stroke="#FCD34D" strokeWidth="8" strokeLinecap="round" className="animate-pulse" />
          )}

          {/* Horns */}
          {!isWeak && (
            <>
              <path d="M80 80 C70 60 60 50 50 60" stroke={isDragon ? "#FCD34D" : (isSuper ? "#F59E0B" : "#F472B6")} strokeWidth={isDragon ? "8" : (isStrong || isSuper ? "16" : "12")} strokeLinecap="round" />
              <path d="M180 80 C190 60 200 50 210 60" stroke={isDragon ? "#FCD34D" : (isSuper ? "#F59E0B" : "#F472B6")} strokeWidth={isDragon ? "8" : (isStrong || isSuper ? "16" : "12")} strokeLinecap="round" />
              
              {/* Dragon Long Horns */}
              {isDragon && (
                 <path d="M80 80 Q60 20 40 10" stroke="#FCD34D" strokeWidth="6" strokeLinecap="round" />
              )}
              {isDragon && (
                 <path d="M180 80 Q200 20 220 10" stroke="#FCD34D" strokeWidth="6" strokeLinecap="round" />
              )}
            </>
          )}

          {/* Body Path */}
          <path 
            d={isWeak 
              ? "M70 130 C70 80 190 80 190 130 C195 180 200 230 130 230 C60 230 65 180 70 130 Z" 
              : isDragon
              ? "M70 120 C70 60 190 60 190 120 C210 180 210 240 130 240 C50 240 50 180 70 120 Z" // Dragon body
              : "M60 120 C60 60 200 60 200 120 C210 180 220 240 130 240 C40 240 50 180 60 120 Z" // Plump body
            }
            fill={getBodyColor()}
            stroke="white"
            strokeWidth="4"
            className="transition-colors duration-500 drop-shadow-xl"
          />
          
          {/* Dragon Tail */}
          {isDragon && (
            <path d="M200 200 Q240 220 230 180" stroke="#EF4444" strokeWidth="12" strokeLinecap="round" fill="none" />
          )}
          {isDragon && (
             <path d="M230 180 L240 170 L220 170 Z" fill="#FCD34D" />
          )}

          <defs>
            <linearGradient id="bodyGradient" x1="130" y1="60" x2="130" y2="240" gradientUnits="userSpaceOnUse">
              <stop stopColor="#C084FC" /> 
              <stop offset="1" stopColor="#818CF8" /> 
            </linearGradient>
            <linearGradient id="dragonGradient" x1="130" y1="60" x2="130" y2="240" gradientUnits="userSpaceOnUse">
              <stop stopColor="#EF4444" /> 
              <stop offset="1" stopColor="#B91C1C" /> 
            </linearGradient>
          </defs>

          {/* Blush */}
          {!isWeak && !isDragon && (
            <>
              <ellipse cx="75" cy="155" rx="12" ry="8" fill="#F9A8D4" opacity="0.6" />
              <ellipse cx="185" cy="155" rx="12" ry="8" fill="#F9A8D4" opacity="0.6" />
            </>
          )}

          {/* Eyes Group */}
          <g className={isYuck ? "animate-spin origin-[130px_130px]" : "animate-blink origin-[130px_130px]"}>
            {/* Left Eye */}
            <circle cx="95" cy="130" r={isWeak ? "15" : "22"} fill="white" />
            <circle 
              cx={isWaiting ? "100" : "95"} 
              cy="130" 
              r={isWeak || isDragon ? "5" : "10"} 
              fill="#1E1B4B" 
            />
            {isDragon && <path d="M80 110 L110 120" stroke="black" strokeWidth="3" />} {/* Dragon Eyebrow */}

            {/* Right Eye */}
            <circle cx="165" cy="130" r={isWeak ? "15" : "22"} fill="white" />
            <circle 
              cx={isWaiting ? "160" : "165"} 
              cy="130" 
              r={isWeak || isDragon ? "5" : "10"} 
              fill="#1E1B4B" 
            />
            {isDragon && <path d="M150 120 L180 110" stroke="black" strokeWidth="3" />} {/* Dragon Eyebrow */}
          </g>

          {/* Mouth */}
          <g className="transition-all duration-300">
            {isEating ? (
               <path d="M105 190 Q130 210 155 190 Q130 170 105 190 Z" fill="#4C1D95" className="animate-[pulse_0.2s_infinite]" />
            ) : isYuck || isWeak ? (
              <path d="M100 200 Q130 180 160 200" stroke="#4C1D95" strokeWidth="6" strokeLinecap="round" fill="none" />
            ) : isWaiting ? (
               <circle cx="130" cy="190" r="18" fill="#4C1D95" />
            ) : isDragon ? (
               <path d="M110 190 Q130 210 150 190" stroke="white" strokeWidth="4" fill="none" /> 
            ) : (
              <path d="M110 190 Q130 205 150 190" stroke="#4C1D95" strokeWidth="6" strokeLinecap="round" fill="none" />
            )}
          </g>
          
          {/* Dragon Teeth */}
          {isDragon && (
             <>
               <path d="M115 190 L120 200 L125 190" fill="white" />
               <path d="M135 190 L140 200 L145 190" fill="white" />
             </>
          )}
        </svg>
      </div>

      {/* Thought Bubble */}
      {state === 'eating' && (
        <div className="absolute -top-4 -right-8 bg-white text-black p-3 rounded-2xl rounded-bl-none shadow-lg animate-bounce border-2 border-pink-300 z-50 whitespace-nowrap">
           <span className="text-xl font-bold">Yummy! 😋</span>
        </div>
      )}
      {state === 'yuck' && (
        <div className="absolute -top-4 -right-8 bg-white text-black p-3 rounded-2xl rounded-bl-none shadow-lg animate-bounce border-2 border-green-500 z-50 whitespace-nowrap">
           <span className="text-xl font-bold">Booo! 🤢</span>
        </div>
      )}
    </div>
  );
};

export default Monster;
