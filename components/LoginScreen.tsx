import React from 'react';
import { WOOD_TEXTURE } from '../constants';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-stone-100 flex flex-col items-center justify-center overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0 w-full h-full bg-cover bg-center"
        style={{ backgroundImage: `url(${WOOD_TEXTURE})` }}
      >
          <div className="absolute inset-0 bg-stone-900/20 mix-blend-multiply"></div>
      </div>

      <div className="relative z-10 bg-white/95 backdrop-blur-sm p-12 rounded-sm shadow-2xl max-w-md w-full text-center border border-stone-200">
        <h1 className="font-serif text-4xl text-stone-800 mb-2">2026.</h1>
        <p className="text-stone-500 italic font-serif mb-8 text-sm">Design your life with intention.</p>
        
        <button 
          onClick={onLogin}
          className="flex items-center justify-center gap-3 w-full bg-white border border-stone-300 hover:bg-stone-50 transition-colors text-stone-700 py-3 px-4 rounded-sm shadow-sm group"
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
          <span className="text-sm font-medium tracking-wide">Continue with Google</span>
        </button>

        <p className="mt-6 text-[10px] text-stone-400 uppercase tracking-widest">
            Private &bull; Secure &bull; Local
        </p>
      </div>
    </div>
  );
};