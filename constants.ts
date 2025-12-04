import { Deck } from './types';

export const INITIAL_DECKS: Deck[] = [
  {
    id: 'deck_1',
    name: 'Inglés Básico',
    cards: [
      { id: 'c1', front: 'Hello', back: 'Hola' },
      { id: 'c2', front: 'Goodbye', back: 'Adiós' },
      { id: 'c3', front: 'Thank you', back: 'Gracias' },
      { id: 'c4', front: 'Please', back: 'Por favor' },
      { id: 'c5', front: 'Good morning', back: 'Buenos días' },
      { id: 'c6', front: 'Good night', back: 'Buenas noches' },
      { id: 'c7', front: 'How are you?', back: '¿Cómo estás?' },
      { id: 'c8', front: 'My name is...', back: 'Mi nombre es... / Me llamo...' },
      { id: 'c9', front: 'Nice to meet you', back: 'Mucho gusto' },
      { id: 'c10', front: 'See you later', back: 'Hasta luego' },
      { id: 'c11', front: 'Excuse me', back: 'Disculpe / Permiso' },
      { id: 'c12', front: "I don't understand", back: 'No entiendo' },
      { id: 'c13', front: 'Can you help me?', back: '¿Me puede ayudar?' },
      { id: 'c14', front: 'Where is...?', back: '¿Dónde está...?' },
      { id: 'c15', front: 'How much is it?', back: '¿Cuánto cuesta?' },
    ],
  },
  {
    id: 'deck_2',
    name: 'Ciencias - Célula',
    cards: [
      { id: 'sci1', front: 'Célula', back: 'Unidad básica de la vida' },
      { id: 'sci2', front: 'Núcleo', back: 'Centro de control de la célula' },
      { id: 'sci3', front: 'Mitocondria', back: 'Produce energía (ATP)' },
      { id: 'sci4', front: 'Membrana', back: 'Capa que rodea la célula' },
      { id: 'sci5', front: 'Citoplasma', back: 'Líquido dentro de la célula' },
    ],
  },
];