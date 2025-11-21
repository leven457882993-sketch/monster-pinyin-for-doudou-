
import { PinyinChar } from './types';

export const PINYIN_DATA: PinyinChar[] = [
  // Initials (声母) - Group 1
  { char: 'b', type: 'initial', group: 'bo po mo fo' },
  { char: 'p', type: 'initial', group: 'bo po mo fo' },
  { char: 'm', type: 'initial', group: 'bo po mo fo' },
  { char: 'f', type: 'initial', group: 'bo po mo fo' },
  // Group 2
  { char: 'd', type: 'initial', group: 'de te ne le' },
  { char: 't', type: 'initial', group: 'de te ne le' },
  { char: 'n', type: 'initial', group: 'de te ne le' },
  { char: 'l', type: 'initial', group: 'de te ne le' },
  // Group 3
  { char: 'g', type: 'initial', group: 'ge ke he' },
  { char: 'k', type: 'initial', group: 'ge ke he' },
  { char: 'h', type: 'initial', group: 'ge ke he' },
  // Group 4
  { char: 'j', type: 'initial', group: 'ji qi xi' },
  { char: 'q', type: 'initial', group: 'ji qi xi' },
  { char: 'x', type: 'initial', group: 'ji qi xi' },
  // Finals (Simple)
  { char: 'a', type: 'final', group: 'Simple Finals' },
  { char: 'o', type: 'final', group: 'Simple Finals' },
  { char: 'e', type: 'final', group: 'Simple Finals' },
  { char: 'i', type: 'final', group: 'Simple Finals' },
  { char: 'u', type: 'final', group: 'Simple Finals' },
  { char: 'ü', type: 'final', group: 'Simple Finals' },
];

// Mapping to Chinese characters that represent the standard sound of the Pinyin letter.
// Updated to use common elementary school teaching references and avoid polyphones.
export const PINYIN_PRONUNCIATION_MAP: Record<string, string> = {
  'b': '玻', 'p': '坡', 'm': '摸', 'f': '佛',
  'd': '德', 't': '特', 'n': '呢', 'l': '乐',
  'g': '哥', 'k': '蝌', 'h': '喝',
  'j': '鸡', 'q': '七', 'x': '西',
  'z': '资', 'c': '雌', 's': '思',
  'zh': '知', 'ch': '吃', 'sh': '诗', 'r': '日',
  'y': '衣', 'w': '屋',
  'a': '阿', 'o': '喔', 'e': '鹅', 
  'i': '衣', 'u': '乌', 'ü': '迂',
};

export const SYSTEM_PROMPT_KIDS = `
You are a cheerful teacher for a 6-year-old Chinese boy. 
Your task is to generate a fun, simple example for a specific Pinyin character.
Return JSON only.
Format:
{
  "word": "example word in Chinese characters",
  "emoji": "a single emoji representing the word",
  "sentence": "A very short, funny sentence (max 12 chars) using the word."
}
Keep it simple, related to animals, space, food, or daily life.
`;