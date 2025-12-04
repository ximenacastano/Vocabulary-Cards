import React, { useState, useEffect } from 'react';
import { Card, Deck } from '../types';

interface AddDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
}

export const AddDeckModal: React.FC<AddDeckModalProps> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-textPrimary">Nuevo Mazo</h2>
        <input
          type="text"
          placeholder="Nombre del mazo (ej: Matemáticas)"
          className="w-full border border-gray-300 rounded-lg p-3 mb-6 focus:ring-2 focus:ring-primary outline-none"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-textSecondary hover:bg-gray-100 rounded-lg"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              if (name.trim()) {
                onSave(name);
                setName('');
              }
            }}
            disabled={!name.trim()}
            className="px-4 py-2 bg-secondary text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
};

interface AddCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (front: string, back: string, deckId: string) => void;
  decks: Deck[];
  currentDeckId: string;
}

export const AddCardModal: React.FC<AddCardModalProps> = ({
  isOpen,
  onClose,
  onSave,
  decks,
  currentDeckId,
}) => {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [selectedDeckId, setSelectedDeckId] = useState(currentDeckId);

  // Sync selected deck when modal opens or current deck changes
  useEffect(() => {
    if (isOpen) {
      setSelectedDeckId(currentDeckId);
      setFront('');
      setBack('');
    }
  }, [isOpen, currentDeckId]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (front.trim() && back.trim()) {
      onSave(front, back, selectedDeckId);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-4 text-textPrimary">Agregar Tarjeta</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-textSecondary mb-1">Mazo</label>
            <select
              value={selectedDeckId}
              onChange={(e) => setSelectedDeckId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary outline-none"
            >
              {decks.map(deck => (
                <option key={deck.id} value={deck.id}>{deck.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-textSecondary mb-1">Palabra o Término (Frente)</label>
            <input
              type="text"
              placeholder="Ej: Hello"
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-primary outline-none"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-textSecondary mb-1">Traducción o Definición (Reverso)</label>
            <input
              type="text"
              placeholder="Ej: Hola"
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-primary outline-none"
              value={back}
              onChange={(e) => setBack(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-textSecondary hover:bg-gray-100 rounded-lg"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={!front.trim() || !back.trim()}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            Guardar Tarjeta
          </button>
        </div>
      </div>
    </div>
  );
};