
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_PROMPT_KIDS } from '../constants';
import { AIContentResponse } from '../types';

// Initialize Gemini Client
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY is missing! Using fallback data.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generatePinyinContent = async (pinyin: string): Promise<AIContentResponse> => {
  const client = getClient();
  
  // Default Fallback Data (Offline Mode)
  const fallback: AIContentResponse = {
    word: "学习",
    emoji: "📚",
    sentence: `我们一起学习拼音 ${pinyin} 吧！`
  };

  if (!client) return fallback;
  
  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate content for Pinyin: "${pinyin}"`,
      config: {
        systemInstruction: SYSTEM_PROMPT_KIDS,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            emoji: { type: Type.STRING },
            sentence: { type: Type.STRING }
          },
          required: ["word", "emoji", "sentence"]
        }
      }
    });

    const text = response.text;
    if (!text) return fallback;
    return JSON.parse(text) as AIContentResponse;
  } catch (error) {
    console.error("Gemini Content Gen Error (using fallback):", error);
    return fallback;
  }
};

export const generateMonsterReaction = async (pinyin: string): Promise<string> => {
  const client = getClient();
  if (!client) return "真好吃！";

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `The kid just fed the monster the Pinyin letter "${pinyin}". The monster likes it. 
      Write a very short, funny, 5-word max reaction in Chinese saying what it tastes like.
      Example: "像巧克力一样甜！" or "嘎嘣脆！"`,
      config: {
        maxOutputTokens: 20,
      }
    });
    return response.text || "真好吃！";
  } catch (error) {
    return "太美味了！";
  }
}
