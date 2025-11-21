
export enum GameState {
  MENU = 'MENU',
  LEARN_SELECT = 'LEARN_SELECT',
  LEARN_DETAIL = 'LEARN_DETAIL',
  MONSTER_GAME = 'MONSTER_GAME', // Replaces QUIZ
  VICTORY = 'VICTORY'
}

export interface PinyinChar {
  char: string;
  type: 'initial' | 'final' | 'overall'; // 声母, 韵母, 整体认读
  group: string; // e.g., 唇音
}

export interface AIContentResponse {
  word: string;
  emoji: string;
  sentence: string;
}

export interface MonsterReaction {
  reaction: 'yummy' | 'yuck';
  comment: string; // e.g. "Tastes like Banana!"
}

export type AudioStatus = 'idle' | 'loading' | 'playing' | 'error';
