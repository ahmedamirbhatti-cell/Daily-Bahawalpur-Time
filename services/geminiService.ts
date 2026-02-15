
import { GoogleGenAI } from "@google/genai";
import { NewsArticle, NewsCategory, NewsSource } from "../types";

export interface LiveScore {
  teamA: string;
  scoreA: string;
  teamB: string;
  scoreB: string;
  status: string;
  overs?: string;
  lastUpdate: string;
}

export async function fetchLiveScore(): Promise<LiveScore | null> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Find the real-time live score of the today's cricket match between Pakistan and India (T20). 
    Provide the details in the following exact format in Urdu:
    [TEAM1]: نام
    [SCORE1]: رنز/وکٹ
    [TEAM2]: نام
    [SCORE2]: رنز/وکٹ
    [OVERS]: اوورز
    [STATUS]: میچ کی صورتحال (مثلاً: پاکستان کو جیت کے لیے 20 رنز درکار ہیں)
    
    If no match is currently live or scheduled for today, start the response with 'NO_MATCH'.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1,
      },
    });

    const text = response.text || "";
    if (text.includes("NO_MATCH")) return null;

    const teamAMatch = text.match(/\[TEAM1\]:\s*(.*)/);
    const scoreAMatch = text.match(/\[SCORE1\]:\s*(.*)/);
    const teamBMatch = text.match(/\[TEAM2\]:\s*(.*)/);
    const scoreBMatch = text.match(/\[SCORE2\]:\s*(.*)/);
    const oversMatch = text.match(/\[OVERS\]:\s*(.*)/);
    const statusMatch = text.match(/\[STATUS\]:\s*(.*)/);

    return {
      teamA: teamAMatch?.[1]?.trim() || "پاکستان",
      scoreA: scoreAMatch?.[1]?.trim() || "-",
      teamB: teamBMatch?.[1]?.trim() || "انڈیا",
      scoreB: scoreBMatch?.[1]?.trim() || "-",
      overs: oversMatch?.[1]?.trim() || "",
      status: statusMatch?.[1]?.trim() || "براہ راست اپڈیٹ",
      lastUpdate: new Date().toLocaleTimeString('ur-PK', { hour: '2-digit', minute: '2-digit' })
    };
  } catch (error) {
    console.error("Error fetching live score:", error);
    return null;
  }
}

export async function generateEditorialImage(headline: string, aspectRatio: "16:9" | "1:1" = "16:9"): Promise<string | null> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `A professional editorial news photograph for the headline: "${headline}". 
    The image MUST feature the headline text professionally integrated into the scene using beautiful, authentic Urdu Nastaliq calligraphy or modern Urdu typography. 
    Style: High-quality photojournalism (AP/Reuters style), cinematic lighting, 4K detail. 
    No English text, only Urdu text. Composition should be centered and balanced.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: "2K"
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    if (error instanceof Error && error.message.includes("Requested entity was not found")) {
       window.dispatchEvent(new CustomEvent('gemini-key-error'));
    }
    return null;
  }
}

export async function fetchDailyNews(
  category: NewsCategory,
  date: string
): Promise<NewsArticle[]> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const isToday = date === new Date().toISOString().split('T')[0];
    const timeContext = isToday ? "گزشتہ 24 گھنٹوں کی تازہ ترین خبریں" : `${date} کی خبریں`;
    
    const prompt = `آپ 'بہاولپور ٹائمز' کے ایڈیٹر ہیں۔ 
    نیچے دی گئی کیٹیگری میں ${timeContext} کے لیے 5 اہم تصدیق شدہ خبریں منتخب کریں۔ 
    زبان: معیاری اردو۔ کیٹیگری: "${category}"
    
    فارمیٹ:
    [HEADLINE]: (سرخی)
    [SUMMARY]: (خلاصہ)
    
    خبروں کو "---" سے الگ کریں۔`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.2,
      },
    });

    const text = response.text || "";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: NewsSource[] = chunks
      .filter(chunk => chunk.web)
      .map(chunk => ({
        title: chunk.web?.title || "تصدیق شدہ ذریعہ",
        uri: chunk.web?.uri || "#"
      }));

    const articleBlocks = text.split('---').filter(b => b.trim().length > 0);
    
    const articles: NewsArticle[] = articleBlocks.map((block, index) => {
      const headlineMatch = block.match(/\[HEADLINE\]:\s*(.*)/i);
      const summaryMatch = block.match(/\[SUMMARY\]:\s*([\s\S]*)/i);
      
      const headline = headlineMatch?.[1]?.trim() || "اہم خبر";
      const summary = summaryMatch?.[1]?.trim() || "تفصیل دستیاب نہیں ہے۔";
      
      return {
        id: `${date}-${category}-ur-${index}`,
        headline,
        summary,
        category,
        sources: sources.slice(index * 2, (index * 2) + 2) 
      };
    });

    return articles;
  } catch (error) {
    console.error("Error in fetchDailyNews:", error);
    throw new Error("تازہ ترین خبریں لوڈ کرنے میں دشواری پیش آ رہی ہے۔");
  }
}

export async function fetchArticleDetail(headline: string, summary: string): Promise<string> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `رپورٹ تیار کریں:
    سرخی: ${headline}
    خلاصہ: ${summary}
    تازہ ترین معلومات کی تصدیق کے لیے گوگل سرچ کا استعمال کریں۔ 
    300 الفاظ کی رپورٹ معیاری اردو میں لکھیں۔`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.3,
      },
    });

    return response.text || "تفصیلات دستیاب نہیں ہیں۔";
  } catch (error) {
    console.error("Error in fetchArticleDetail:", error);
    return "رپورٹ لوڈ کرنے میں ناکامی۔";
  }
}
