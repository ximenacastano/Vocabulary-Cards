import React from 'react';
import { Deck, Settings } from '../types';

interface SidebarProps {
  decks: Deck[];
  currentDeckId: string;
  onSelectDeck: (id: string) => void;
  onNewDeck: () => void;
  onAddCard: () => void;
  onDeleteDeck: (id: string) => void;
  settings: Settings;
  onToggleSound: () => void;
  completedCount: number;
  totalCards: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  decks,
  currentDeckId,
  onSelectDeck,
  onNewDeck,
  onAddCard,
  onDeleteDeck,
  settings,
  onToggleSound,
  completedCount,
  totalCards,
}) => {
  const progressPercentage = totalCards > 0 ? Math.round((completedCount / totalCards) * 100) : 0;

  return (
    <aside className="w-full md:w-1/4 bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden">
      {/* Decks Section */}
      <div className="p-4 border-b border-gray-100 flex-1 overflow-y-auto">
        <h2 className="text-lg font-bold text-textPrimary mb-3 flex items-center gap-2">
          <span>📚</span> Mis Mazos
        </h2>
        <div className="space-y-2">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                deck.id === currentDeckId
                  ? 'bg-blue-50 border-l-4 border-primary'
                  : 'hover:bg-gray-50 border-l-4 border-transparent'
              }`}
              onClick={() => onSelectDeck(deck.id)}
            >
              <div className="truncate">
                <p className={`font-medium truncate ${deck.id === currentDeckId ? 'text-primary' : 'text-textPrimary'}`}>
                  {deck.name}
                </p>
                <span className="text-xs text-textSecondary">
                  {deck.cards.length} tarjetas
                </span>
              </div>
              {deck.id === currentDeckId && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if(confirm(`¿Eliminar mazo "${deck.name}"?`)) onDeleteDeck(deck.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-danger hover:bg-red-50 rounded"
                  title="Eliminar mazo"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
        
        <button
          onClick={onNewDeck}
          className="mt-4 w-full py-2 px-4 border-2 border-dashed border-gray-300 rounded-lg text-textSecondary hover:border-secondary hover:text-secondary transition-colors flex items-center justify-center gap-2"
        >
          <span>+</span> Nuevo Mazo
        </button>
      </div>

      {/* Actions */}
      <div className="p-4 border-b border-gray-100">
        <button
          onClick={onAddCard}
          className="w-full bg-primary hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg shadow-md transition-transform transform active:scale-95 flex items-center justify-center gap-2"
        >
          <span>➕</span> Agregar Tarjeta
        </button>
        
        <div className="mt-4 flex items-center justify-between text-sm text-textSecondary">
          <span>Sonido</span>
          <button 
            onClick={onToggleSound}
            className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.soundEnabled ? 'bg-primary' : 'bg-gray-300'}`}
          >
            <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>

      {/* Progress */}
      {settings.showProgress && (
        <div className="p-6 bg-gray-50">
          <div className="flex justify-between items-end mb-2">
            <h3 className="font-bold text-textPrimary">Progreso</h3>
            <span className="text-sm text-primary font-bold">{progressPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-secondary h-2.5 rounded-full transition-all duration-500" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          <p className="text-xs text-textSecondary mt-2">
            Tarjeta {totalCards > 0 ? completedCount : 0} de {totalCards}
          </p>
        </div>
      )}
    </aside>
  );
};