export interface Card {
  id: string;
  front: string;
  back: string;
}

export interface Deck {
  id: string;
  name: string;
  cards: Card[];
}

export interface Settings {
  soundEnabled: boolean;
  showProgress: boolean;
}

export type ModalType = 'ADD_DECK' | 'ADD_CARD' | 'EDIT_CARD' | null;