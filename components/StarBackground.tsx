import React from 'react';

const StarBackground: React.FC = () => {
  // Generate random stars
  const stars = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 3}s`,
    size: Math.random() > 0.7 ? 'w-1 h-1' : 'w-0.5 h-0.5',
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Deep Space Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f0c29] via-[#302b63] to-[#24243e]"></div>
      
      {/* Stars */}
      {stars.map((star) => (
        <div
          key={star.id}
          className={`absolute bg-white rounded-full opacity-80 animate-twinkle ${star.size}`}
          style={{
            left: star.left,
            top: star.top,
            animationDelay: star.delay,
          }}
        />
      ))}
      
      {/* Decorative Planet */}
      <div className="absolute top-[-50px] right-[-50px] w-40 h-40 bg-purple-500 rounded-full mix-blend-overlay opacity-30 blur-3xl"></div>
      <div className="absolute bottom-[-100px] left-[-100px] w-64 h-64 bg-blue-500 rounded-full mix-blend-overlay opacity-20 blur-3xl"></div>
    </div>
  );
};

export default StarBackground;
