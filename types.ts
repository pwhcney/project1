export interface VectorScores {
  resourceConsumption: number; // 0 (High consumption) to 10 (Low consumption/Efficient)
  recyclability: number;       // 0 (Hard) to 10 (Easy/Fully Recyclable)
  carbonFootprint: number;     // 0 (High emission) to 10 (Low/Carbon Neutral)
  sustainability: number;      // 0 (Short term) to 10 (Long term/Fair trade)
  affordability: number;       // 0 (Expensive) to 10 (Cheap) - Mapped from Price
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  scores: VectorScores;
  matchScore?: number; // Calculated Cosine Similarity
  magnitude?: number;  // Pre-calculated vector magnitude
}

export interface RecommendationResult {
  product: Product;
  similarity: number;
}
