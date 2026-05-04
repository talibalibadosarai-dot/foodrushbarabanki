import { GoogleGenAI } from '@google/genai';

// Assume GEMINI_API_KEY is defined in vite config process.env
const apiKey = process.env.GEMINI_API_KEY || '';

let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export async function generateChatResponse(prompt: string, context: string = ''): Promise<string> {
  if (!ai) {
    return "I'm sorry, my AI features are currently not configured. Please check the API key.";
  }

  const systemInstruction = `You are a helpful AI assistant for the 'Food Rush Barabanki' food delivery app.
  You can speak in Hindi and English.
  Current Context: ${context}
  Help the user suggest food, answer FAQs, and generally be a good food guide.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });
    return response.text || "I couldn't process that.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Oops, something went wrong while communicating with my brain.";
  }
}
