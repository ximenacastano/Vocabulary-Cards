import React, { useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_DECKS } from './constants';
import { Deck, Card, Settings, ModalType } from './types';
import { Sidebar } from './components/Sidebar';
import { Flashcard } from './components/Flashcard';
import { AddDeckModal, AddCardModal } from './components/Modals';

// Simple sound synthesis to avoid external assets
const playFlipSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch (e) {
    console.error("Audio playback failed", e);
  }
};

const App: React.FC = () => {
  // --- State ---
  const [decks, setDecks] = useState<Deck[]>(() => {
    const saved = localStorage.getItem('vocab_decks');
    return saved ? JSON.parse(saved) : INITIAL_DECKS;
  });

  const [currentDeckId, setCurrentDeckId] = useState<string>(() => {
    const saved = localStorage.getItem('vocab_current_deck_id');
    return saved || (INITIAL_DECKS.length > 0 ? INITIAL_DECKS[0].id : '');
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('vocab_settings');
    return saved ? JSON.parse(saved) : { soundEnabled: true, showProgress: true };
  });

  // Navigation state
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  // Modals state
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  // Derived state
  const currentDeck = decks.find(d => d.id === currentDeckId);
  // We use a separate state for the displayed cards to handle shuffling without mutating the actual deck order persistently
  const [displayCards, setDisplayCards] = useState<Card[]>([]);

  // --- Effects ---

  // Initialize display cards when deck changes
  useEffect(() => {
    if (currentDeck) {
      setDisplayCards(currentDeck.cards);
      setCurrentCardIndex(0);
      setIsFlipped(false);
    } else {
      setDisplayCards([]);
    }
  }, [currentDeck]); // Only re-run if the deck object reference changes or ID changes

  // Persistence
  useEffect(() => {
    localStorage.setItem('vocab_decks', JSON.stringify(decks));
  }, [decks]);

  useEffect(() => {
    localStorage.setItem('vocab_current_deck_id', currentDeckId);
  }, [currentDeckId]);

  useEffect(() => {
    localStorage.setItem('vocab_settings', JSON.stringify(settings));
  }, [settings]);

  // --- Actions ---

  const handleFlip = useCallback(() => {
    setIsFlipped(prev => !prev);
    if (settings.soundEnabled && !isFlipped) playFlipSound();
  }, [settings.soundEnabled, isFlipped]);

  const handleNext = useCallback(() => {
    if (currentCardIndex < displayCards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev + 1), 150);
    } else {
        // Loop back to start optional? Or just stop. Prompt implies standard nav.
        // Let's loop for smoother UX in class
        setIsFlipped(false);
        setTimeout(() => setCurrentCardIndex(0), 150);
    }
  }, [currentCardIndex, displayCards.length]);

  const handlePrev = useCallback(() => {
    if (currentCardIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev - 1), 150);
    }
  }, [currentCardIndex]);

  const handleShuffle = () => {
    if (!currentDeck) return;
    setIsFlipped(false);
    
    // Fisher-Yates shuffle
    const shuffled = [...currentDeck.cards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    setDisplayCards(shuffled);
    setCurrentCardIndex(0);
  };

  const handleRestart = () => {
    setIsFlipped(false);
    setCurrentCardIndex(0);
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeModal) return; // Disable shortcuts if modal is open

      switch (e.key) {
        case ' ':
        case 'Enter':
          e.preventDefault();
          handleFlip();
          break;
        case 'ArrowRight':
          handleNext();
          break;
        case 'ArrowLeft':
          handlePrev();
          break;
        case 'm':
        case 'M':
            handleShuffle();
            break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, handleFlip, handleNext, handlePrev]);

  // CRUD Operations
  const handleAddDeck = (name: string) => {
    const newDeck: Deck = {
      id: `deck_${Date.now()}`,
      name,
      cards: []
    };
    setDecks([...decks, newDeck]);
    setCurrentDeckId(newDeck.id);
    setActiveModal(null);
  };

  const handleDeleteDeck = (id: string) => {
    const newDecks = decks.filter(d => d.id !== id);
    setDecks(newDecks);
    if (currentDeckId === id && newDecks.length > 0) {
      setCurrentDeckId(newDecks[0].id);
    } else if (newDecks.length === 0) {
      setCurrentDeckId('');
    }
  };

  const handleAddCard = (front: string, back: string, deckId: string) => {
    const newCard: Card = {
      id: `card_${Date.now()}`,
      front,
      back
    };
    
    setDecks(prevDecks => prevDecks.map(deck => {
      if (deck.id === deckId) {
        return { ...deck, cards: [...deck.cards, newCard] };
      }
      return deck;
    }));
    setActiveModal(null);
  };

  const handleToggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((e) => {
        console.error(`Error attempting to enable full-screen mode: ${e.message} (${e.name})`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const handleDeleteCard = (cardId: string) => {
      if(!currentDeck) return;
      if(!confirm("¿Eliminar esta tarjeta?")) return;

      const updatedCards = currentDeck.cards.filter(c => c.id !== cardId);
      setDecks(prev => prev.map(d => d.id === currentDeck.id ? {...d, cards: updatedCards} : d));
      // Display cards will auto-update via Effect, but we need to handle index bounds
      if (currentCardIndex >= updatedCards.length) {
          setCurrentCardIndex(Math.max(0, updatedCards.length - 1));
      }
      setIsFlipped(false);
  }

  // --- Render ---

  const activeCard = displayCards[currentCardIndex];

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-background font-sans">
      {/* Sidebar */}
      <Sidebar
        decks={decks}
        currentDeckId={currentDeckId}
        onSelectDeck={setCurrentDeckId}
        onNewDeck={() => setActiveModal('ADD_DECK')}
        onAddCard={() => setActiveModal('ADD_CARD')}
        onDeleteDeck={handleDeleteDeck}
        settings={settings}
        onToggleSound={() => setSettings(s => ({ ...s, soundEnabled: !s.soundEnabled }))}
        completedCount={currentCardIndex + 1}
        totalCards={displayCards.length}
      />

      {/* Main Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎴</span>
            <h1 className="text-xl font-bold text-textPrimary hidden sm:block">Tarjetas de Vocabulario</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleToggleFullScreen}
              className="p-2 hover:bg-gray-100 rounded-full text-textSecondary"
              title="Pantalla Completa"
            >
              ⛶
            </button>
            <div className="text-sm font-medium text-textSecondary bg-gray-100 px-3 py-1 rounded-full">
              {currentDeck ? currentDeck.name : 'Sin mazo seleccionado'}
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 relative">
          
          {!currentDeck ? (
            <div className="text-center text-textSecondary">
              <span className="text-6xl block mb-4">📚</span>
              <p className="text-xl">Selecciona o crea un mazo para comenzar.</p>
              <button 
                onClick={() => setActiveModal('ADD_DECK')}
                className="mt-4 px-6 py-2 bg-secondary text-white rounded-lg hover:bg-green-600"
              >
                Crear Mazo
              </button>
            </div>
          ) : displayCards.length === 0 ? (
            <div className="text-center text-textSecondary">
              <span className="text-6xl block mb-4">📭</span>
              <p className="text-xl">Este mazo está vacío.</p>
              <button 
                onClick={() => setActiveModal('ADD_CARD')}
                className="mt-4 px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-600"
              >
                Agregar Primera Tarjeta
              </button>
            </div>
          ) : (
            <>
              {/* Flashcard Area */}
              <div className="w-full flex-1 flex flex-col items-center justify-center min-h-0">
                <Flashcard 
                  card={activeCard} 
                  isFlipped={isFlipped} 
                  onFlip={handleFlip} 
                />
                
                {/* Delete current card button (small utility) */}
                <button 
                    onClick={() => handleDeleteCard(activeCard.id)}
                    className="mt-4 text-xs text-red-400 hover:text-red-600 underline"
                >
                    Eliminar tarjeta actual
                </button>
              </div>

              {/* Controls */}
              <div className="w-full max-w-3xl mt-8">
                {/* Main Flip Action */}
                <button
                  onClick={handleFlip}
                  className="w-full py-4 mb-6 bg-primary hover:bg-blue-600 active:bg-blue-700 text-white text-lg font-bold rounded-xl shadow-lg transition-all transform hover:-translate-y-1 active:translate-y-0"
                >
                  {isFlipped ? '🔄 Ocultar Traducción' : '👁️ Mostrar Traducción'}
                </button>

                {/* Navigation Bar */}
                <div className="flex items-center justify-between gap-4">
                  <button
                    onClick={handlePrev}
                    disabled={currentCardIndex === 0}
                    className="flex-1 py-3 px-4 border-2 border-gray-300 text-textSecondary font-semibold rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    ◀ Anterior
                  </button>
                  
                  <div className="flex gap-2">
                     <button
                        onClick={handleRestart}
                        className="p-3 border-2 border-gray-300 text-textSecondary rounded-lg hover:bg-gray-100 hover:text-primary transition-colors"
                        title="Reiniciar"
                     >
                        ↺
                     </button>
                     <button
                        onClick={handleShuffle}
                        className="p-3 border-2 border-gray-300 text-textSecondary rounded-lg hover:bg-gray-100 hover:text-primary transition-colors"
                        title="Mezclar"
                     >
                        🔀
                     </button>
                  </div>

                  <button
                    onClick={handleNext}
                    // Loop is enabled, so usually not disabled unless specific requirement. 
                    // But visually let's indicate end if not looping immediately or create gap.
                    // For now, let's keep it always active to allow looping.
                    className="flex-1 py-3 px-4 border-2 border-gray-300 text-textSecondary font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Siguiente ▶
                  </button>
                </div>
                
                <div className="text-center mt-4 text-sm text-gray-400">
                    Atajos: Espacio (Voltear) • Flechas (Navegar) • M (Mezclar)
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-3 px-6 text-center text-sm text-textSecondary">
          Hecho para Docentes 🌎 • Funciona sin internet
        </footer>
      </main>

      {/* Modals */}
      <AddDeckModal 
        isOpen={activeModal === 'ADD_DECK'} 
        onClose={() => setActiveModal(null)}
        onSave={handleAddDeck}
      />
      <AddCardModal
        isOpen={activeModal === 'ADD_CARD'}
        onClose={() => setActiveModal(null)}
        onSave={handleAddCard}
        decks={decks}
        currentDeckId={currentDeckId}
      />
    </div>
  );
};

export default App;