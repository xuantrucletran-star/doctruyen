import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface TranslationResult {
  text: string;
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax]
  translated_text_vi: string;
}

export async function translateMangaPage(imageBase64: string): Promise<TranslationResult[]> {
  try {
    const prompt = `
      You are a master manga scanlator. 
      1. OCR all English text within the speech bubbles of this manga page.
      2. For each bubble, provide its normalized coordinates [ymin, xmin, ymax, xmax] (0-1000 range). 
         CRITICAL: The box must tightly encompass the entire speech bubble area to allow for inpainting (covering the original text).
      3. Translate the text into Vietnamese.
      4. Guidelines: 
         - The translation must be as natural as a professional scanlation team (teen/casual style, using "cậu", "tớ", "anh", "em", "ngài" appropriately).
         - Keep "thoi thóp" for dying characters, "hét" for screaming, etc.
         - Maintain honorifics if they add flavor (-san, -kun).
      5. Return a JSON array of objects.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/png",
                data: imageBase64.split(",")[1] || imageBase64,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              box_2d: {
                type: Type.ARRAY,
                items: { type: Type.NUMBER },
                description: "[ymin, xmin, ymax, xmax] in 0-1000 scale",
              },
              translated_text_vi: { type: Type.STRING },
            },
            required: ["text", "box_2d", "translated_text_vi"],
          },
        },
      },
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("Gemini Translation Error:", error);
    throw error;
  }
}
