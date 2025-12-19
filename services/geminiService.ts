
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getWinnerBlessing = async (name: string, department: string, prizeName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `你是年会主持人。请为刚刚抽中【${prizeName}】的【${department}】部门的【${name}】写一句非常有创意、幽默且富有祝福感的贺词。字数在30字以内。`,
      config: {
        temperature: 0.8,
        maxOutputTokens: 100
      }
    });
    return response.text?.trim() || "鸿运当头，前程似锦！";
  } catch (error) {
    console.error("Gemini blessing failed", error);
    return "运气爆棚，未来可期！";
  }
};
