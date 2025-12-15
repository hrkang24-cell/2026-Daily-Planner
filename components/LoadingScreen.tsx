import React, { useEffect, useState } from 'react';
import { WOOD_TEXTURE } from '../constants';

interface LoadingScreenProps {
  onFinished: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onFinished }) => {
  const [loadingText, setLoadingText] = useState("Curating morning brief...");
  
  const loadingMessages = [
      "Curating morning brief...",
      "Aligning daily priorities...",
      "Checking market sentiment...",
      "Preparing your space...",
      "Welcome back."
  ];

  useEffect(() => {
    let messageIndex = 0;
    
    // Cycle text through the messages array, then finish
    const textInterval = setInterval(() => {
        messageIndex++;
        if (messageIndex < loadingMessages.length) {
            setLoadingText(loadingMessages[messageIndex]);
        } else {
            clearInterval(textInterval);
            // Slight delay after the final message before unmounting
            setTimeout(onFinished, 800); 
        }
    }, 800);

    return () => clearInterval(textInterval);
  }, [onFinished]);

  return (
    <div className="fixed inset-0 z-[100] bg-stone-100 flex flex-col items-center justify-center overflow-hidden">
      
      {/* Wood Desk Background */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center"
        style={{ backgroundImage: `url(${WOOD_TEXTURE})` }}
      >
          <div className="absolute inset-0 bg-stone-900/10 mix-blend-multiply"></div>
      </div>

      {/* Foreground Text Content */}
      <div className="relative z-[100] flex flex-col items-center animate-in fade-in zoom-in duration-1000">
          <h1 className="font-serif text-6xl md:text-8xl text-stone-900 mb-6 tracking-tight drop-shadow-xl mix-blend-overlay opacity-90">
              2026.
          </h1>
          
          <div className="bg-white/90 backdrop-blur-md px-8 py-3 rounded-full shadow-lg border border-stone-100/50 flex items-center gap-3">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <p className="text-xs font-sans tracking-widest uppercase text-stone-600 min-w-[180px] text-center">
                   {loadingText}
               </p>
          </div>
      </div>

    </div>
  );
};