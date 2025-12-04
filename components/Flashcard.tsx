import React from 'react';
import { Card } from '../types';

interface FlashcardProps {
  card: Card;
  isFlipped: boolean;
  onFlip: () => void;
}

export const Flashcard: React.FC<FlashcardProps> = ({ card, isFlipped, onFlip }) => {
  return (
    <div 
      className="relative w-full max-w-3xl h-[300px] md:h-[400px] perspective-1000 cursor-pointer group"
      onClick={onFlip}
    >
      {/* Container that rotates */}
      <div 
        className={`w-full h-full relative transition-all duration-500 transform-style-3d shadow-2xl rounded-2xl ${
          isFlipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* Front */}
        <div className="absolute inset-0 w-full h-full bg-white rounded-2xl backface-hidden flex flex-col items-center justify-center p-8 border border-gray-100">
           <div className="absolute top-4 left-6 px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-bold uppercase tracking-wide">
             Frente
           </div>
           <h3 className="text-4xl md:text-6xl font-bold text-textPrimary text-center break-words max-w-full">
             {card.front}
           </h3>
           <p className="absolute bottom-4 text-textSecondary text-sm opacity-50">
             Clic o Espacio para voltear
           </p>
        </div>

        {/* Back */}
        <div className="absolute inset-0 w-full h-full bg-cardFlip rounded-2xl backface-hidden rotate-y-180 flex flex-col items-center justify-center p-8 border border-blue-100">
           <div className="absolute top-4 left-6 px-3 py-1 bg-white text-blue-500 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm">
             Reverso
           </div>
           <h3 className="text-3xl md:text-5xl font-medium text-textPrimary text-center break-words max-w-full">
             {card.back}
           </h3>
        </div>
      </div>
    </div>
  );
};