
import { PINYIN_PRONUNCIATION_MAP } from '../constants';

const audioCache: Record<string, HTMLAudioElement> = {};

const playOfflineFallback = (text: string, rate: number = 0.9) => {
  // Cancel any currently playing audio to prevent overlapping
  window.speechSynthesis.cancel();

  // Repeat text for emphasis if it's a single char (likely a Pinyin teaching moment)
  // Adding punctuation forces a pause in the synthesis engine.
  const isSingleChar = text.length <= 1 || (text.length <= 3 && !text.includes(' ')); 
  const textToSpeak = isSingleChar ? `${text}。...... ${text}` : text;

  const utterance = new SpeechSynthesisUtterance(textToSpeak);
  utterance.lang = 'zh-CN';
  // Significantly slower rate for clearer pronunciation (0.6 is very clear/slow)
  utterance.rate = 0.6; 
  utterance.volume = 1.0;
  window.speechSynthesis.speak(utterance);
};

export const playPinyin = (char: string) => {
  // Map "b" -> "玻" to ensure correct pronunciation text
  const text = PINYIN_PRONUNCIATION_MAP[char] || char;
  
  // Primary Strategy: Use high-quality dictionary audio API (Youdao)
  // This provides human-recorded, standard pronunciation.
  const audioUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(text)}&le=zh`;

  try {
    let audio = audioCache[text];
    if (!audio) {
      audio = new Audio(audioUrl);
      audioCache[text] = audio;
    }

    // Reset playback to start
    audio.currentTime = 0;
    // Make it clearer and longer by slowing it down significantly
    audio.playbackRate = 0.6; 
    audio.volume = 1.0;
    
    const playPromise = audio.play();

    if (playPromise !== undefined) {
      playPromise.then(() => {
        // Double read for emphasis (Teaching mode)
        // Play again after a delay suitable for the slow playback rate
        setTimeout(() => {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }, 1500); // Wait approx 1.5s for first slow read to finish
      }).catch(error => {
        console.warn("Online audio failed, switching to offline fallback:", error);
        playOfflineFallback(text);
      });
    }
  } catch (e) {
    // If creating Audio fails (rare), fallback immediately
    playOfflineFallback(text);
  }
};

export const playText = (text: string) => {
  // For longer sentences, SpeechSynthesis is usually better/more dynamic
  // than fetching individual word files.
  playOfflineFallback(text, 0.8);
};
