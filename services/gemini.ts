import { GoogleGenAI, Type } from "@google/genai";
import { StoryConfig, Story, StoryPage } from "../types";

const apiKey = process.env.API_KEY || ''; // In a real app, ensure this is set.

const ai = new GoogleGenAI({ apiKey });

export const generateStoryContent = async (config: StoryConfig): Promise<Story> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    Write a children's story for a ${config.age} year old child named ${config.childName}.
    Theme: ${config.theme}.
    Interests: ${config.interests}.
    
    The story should be engaging, wholesome, and appropriate for the age.
    The output must be a JSON object.
    It should contain a 'title' (string) and 'pages' (array of objects).
    Each page object must have two properties:
    1. 'text' (string): 2-4 sentences of the story for that page.
    2. 'imagePrompt' (string): A detailed, descriptive prompt for an AI image generator to create an illustration for this specific page. This prompt should be in the style of '${config.illustrationStyle}'.

    The story should be about 5-8 pages long.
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
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  imagePrompt: { type: Type.STRING }
                },
                required: ["text", "imagePrompt"]
              }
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
    const fallbackPages: StoryPage[] = [
        { text: `Once upon a time, there was a wonderful child named ${config.childName}.`, imagePrompt: `A cute, smiling child named ${config.childName} in a magical, sunny meadow.` },
        { text: `${config.childName} loved ${config.interests} more than anything else in the world.`, imagePrompt: `${config.childName} happily playing with ${config.interests}.` },
        { text: `One day, a magical adventure began right in the backyard!`, imagePrompt: `A mysterious, sparkling door appearing in ${config.childName}'s backyard.` },
        { text: `It was the most amazing day ever.`, imagePrompt: `${config.childName} looking amazed and happy at the end of the adventure.` }
    ];
    return {
      id: Date.now().toString(),
      title: `The Magical Adventure of ${config.childName}`,
      config,
      timestamp: Date.now(),
      pages: fallbackPages
    };
  }
};

const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
};

export const generateImage = async (prompt: string): Promise<string | null> => {
    const imageModel = "gemini-1.5-flash"; // Or any other suitable model
    try {
        const response = await ai.models.generateContent({
            model: imageModel,
            contents: `
                Generate an image with the following prompt: ${prompt}.
                Ensure the image is vibrant, child-friendly, and of high quality.
            `,
        });

        const image = response.images?.[0];

        if (!image?.buffer) {
            throw new Error("No image buffer returned from API");
        }

        const base64Image = arrayBufferToBase64(image.buffer);
        return `data:image/jpeg;base64,${base64Image}`;
    } catch (error) {
        console.error("Gemini Image Generation Error:", error);
        // Fallback to a placeholder image on error
        const placeholderUrl = `https://placehold.co/600x600/e0e7ff/4c1d95?text=Image+Generation+Error`;
        return placeholderUrl;
    }
};
