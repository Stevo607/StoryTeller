import { GoogleGenAI, Type } from "@google/genai";
import { StoryConfig, Story } from "../types";

const apiKey = process.env.API_KEY || ''; // In a real app, ensure this is set.

const ai = new GoogleGenAI({ apiKey });

export const generateStoryContent = async (config: StoryConfig): Promise<Story> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    Write a children's story for a ${config.age} year old child named ${config.childName}.
    Theme: ${config.theme}.
    Interests: ${config.interests}.
    
    The story should be engaging, wholesome, and appropriate for the age.
    The output must be a JSON object containing the title and an array of pages.
    Each page should be about 2-4 sentences long. Total length should be about 5-8 pages.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            pages: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["title", "pages"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No text returned from API");

    const data = JSON.parse(jsonText);

    return {
      id: Date.now().toString(),
      title: data.title,
      pages: data.pages,
      config,
      timestamp: Date.now()
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback for demo/error handling if API key is missing or fails
    return {
      id: Date.now().toString(),
      title: `The Magical Adventure of ${config.childName}`,
      config,
      timestamp: Date.now(),
      pages: [
        `Once upon a time, there was a wonderful child named ${config.childName}.`,
        `${config.childName} loved ${config.interests} more than anything else in the world.`,
        `One day, a magical adventure began right in the backyard!`,
        `It was the most amazing day ever.`
      ]
    };
  }
};
