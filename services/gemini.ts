import { GoogleGenAI } from "@google/genai";
import { Lens, AnalysisResult, SourceLink } from "../types";

// Initialize the client with the API key from the environment
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeCollection = async (lenses: Lens[]): Promise<AnalysisResult> => {
  if (!apiKey) {
    return {
      content: "未偵測到 API Key，無法啟用 AI 顧問服務。",
      sources: []
    };
  }

  if (lenses.length === 0) {
    return {
      content: "您的圖鑑目前是空的。新增一些隱形眼鏡記錄後，我可以為您提供庫存分析與購買建議！",
      sources: []
    };
  }

  // Summarize inventory for the prompt
  const inventorySummary = lenses.map(l => ({
    brand: l.brand,
    style: l.style,
    color: l.color,
    type: l.lensType,
    power: l.power,
    expiry: l.expiryDate,
    isFavorite: l.isFavorite
  }));

  const prompt = `
    我是隱形眼鏡的使用者。請分析我的以下隱形眼鏡庫存 JSON 數據，並以「專業驗光師兼時尚顧問」的語氣給我一段簡短的繁體中文建議。
    
    請執行以下任務：
    1. **庫存診斷**：是否有快過期或已過期的隱眼？(今天是 ${new Date().toLocaleDateString()})
    2. **風格分析**：分析我偏好的顏色或品牌風格。
    3. **趨勢推薦**：請利用 Google 搜尋工具，查找 2024-2025 年隱形眼鏡的流行趨勢（例如熱門顏色、新材質或技術），並根據我的現有收藏，推薦我下次可以嘗試的風格。
    
    語氣要求：柔和、專業且親切（莫蘭迪風格的質感）。
    字數控制：300 字以內。
    
    庫存數據:
    ${JSON.stringify(inventorySummary)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // Use Flash model for speed and search capability
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // Enable Google Search Grounding
      },
    });

    const content = response.text || "AI 分析暫時無法使用。";
    const sources: SourceLink[] = [];

    // Extract grounding chunks (search sources)
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    chunks.forEach((chunk: any) => {
      if (chunk.web) {
        sources.push({
          title: chunk.web.title,
          url: chunk.web.uri
        });
      }
    });

    return { content, sources };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      content: "分析過程中發生錯誤，請稍後再試。",
      sources: []
    };
  }
};