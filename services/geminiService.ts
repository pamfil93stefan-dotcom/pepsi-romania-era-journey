
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const transformUserImage = async (base64Image: string, era: string) => {
  const ai = getAI();
  
  const prompt = `Task: Photo Transformation.
  Target Era: Romania in the ${era}s.
  Subject: The person in the provided photo.
  Instructions:
  1. Preserve the facial features, expressions, and identity of the person perfectly.
  2. Change their clothing to high-quality, authentic Romanian fashion from the ${era}s.
  3. Change the background to a nostalgic, high-quality urban or nature setting in Romania during the ${era}s (e.g., Calea Victoriei, a mountain resort, or a typical cozy interior).
  4. Apply a photographic filter consistent with the era (e.g., 50s black & white or sepia, 70s warm analog film, 90s vibrant slightly grainy color).
  5. Include a vintage Pepsi bottle or can from that specific era in the person's hand or on a table next to them.
  6. The final output must be a realistic, cinematic, high-definition photograph.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1],
            mimeType: 'image/jpeg',
          },
        },
        { text: prompt },
      ],
    },
    config: {
        imageConfig: {
            aspectRatio: "3:4"
        }
    }
  });

  let generatedImageUrl = '';
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      generatedImageUrl = `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  return generatedImageUrl;
};

export const generateEraDescription = async (era: string) => {
  const ai = getAI();
  const prompt = `Ești un povestitor nostalgic. Scrie un text scurt (max 40 cuvinte) despre experiența Pepsi în România anilor ${era}. Folosește un ton cald, poetic, care să evoce amintiri despre gustul libertății și bucuria momentelor simple. Scrie doar textul, fără ghilimele.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });

  return response.text || "O amintire despre gustul inconfundabil Pepsi.";
};
