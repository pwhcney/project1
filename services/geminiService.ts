import { GoogleGenAI } from "@google/genai";
import { Product, VectorScores } from '../types';

const API_KEY = process.env.API_KEY || '';

// Initialize safely
let ai: GoogleGenAI | null = null;
if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
}

export const analyzeProductMatch = async (
  product: Product, 
  userPrefs: VectorScores
): Promise<string> => {
  if (!ai) {
    return "API Key not configured. Unable to fetch AI insights.";
  }

  const prompt = `
    You are an environmental science expert.
    
    I have matched a user with a product based on Vector Cosine Similarity.
    
    User Preferences (0-10 scale, 10 is highest priority):
    - Resource Efficiency Priority: ${userPrefs.resourceConsumption}
    - Recyclability Priority: ${userPrefs.recyclability}
    - Low Carbon Footprint Priority: ${userPrefs.carbonFootprint}
    - Sustainability Priority: ${userPrefs.sustainability}
    - Price Sensitivity (10 = wants cheap): ${userPrefs.affordability}

    Selected Product: "${product.name}" (${product.category})
    Product Scores (0-10):
    - Resource Efficiency: ${product.scores.resourceConsumption}
    - Recyclability: ${product.scores.recyclability}
    - Low Carbon: ${product.scores.carbonFootprint}
    - Sustainability: ${product.scores.sustainability}
    - Affordability: ${product.scores.affordability}

    The match score (Cosine Similarity) is ${(product.matchScore || 0).toFixed(4)}.

    Briefly explain in 2-3 sentences why this product is a good mathematical and ethical match for this user based on the vector alignment. 
    Focus on the highest aligned attributes.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No analysis available.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate analysis at this time.";
  }
};