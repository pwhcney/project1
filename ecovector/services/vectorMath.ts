import { Product, VectorScores } from '../types';

/**
 * Calculates the magnitude (length) of a vector.
 * ||A|| = sqrt(sum(A_i^2))
 */
export const calculateMagnitude = (scores: VectorScores): number => {
  const values = Object.values(scores);
  const sumSquares = values.reduce((sum, val) => sum + (val * val), 0);
  return Math.sqrt(sumSquares);
};

/**
 * Calculates the dot product of two vectors.
 * A . B = sum(A_i * B_i)
 */
export const calculateDotProduct = (vecA: VectorScores, vecB: VectorScores): number => {
  return (
    vecA.resourceConsumption * vecB.resourceConsumption +
    vecA.recyclability * vecB.recyclability +
    vecA.carbonFootprint * vecB.carbonFootprint +
    vecA.sustainability * vecB.sustainability +
    vecA.affordability * vecB.affordability
  );
};

/**
 * Calculates Cosine Similarity.
 * Cos(theta) = (A . B) / (||A|| * ||B||)
 * Returns a value between -1 and 1 (though likely 0 to 1 for positive scores).
 */
export const calculateCosineSimilarity = (
  userPrefs: VectorScores, 
  productScores: VectorScores,
  productMagnitude?: number
): number => {
  const dotProduct = calculateDotProduct(userPrefs, productScores);
  const magA = calculateMagnitude(userPrefs);
  const magB = productMagnitude || calculateMagnitude(productScores);

  if (magA === 0 || magB === 0) return 0;

  return dotProduct / (magA * magB);
};

/**
 * Main recommendation function.
 * Takes user preferences and product list, returns top N matches.
 * 
 * Includes "Magnitude Correction":
 * Pure Cosine Similarity is scale-invariant (a [2,2] vector matches a [10,10] vector).
 * In product recommendations, magnitude often represents quality or intensity.
 * We apply a penalty if the product's magnitude is significantly lower than the user's preference magnitude.
 */
export const getRecommendations = (
  userPrefs: VectorScores, 
  products: Product[], 
  limit: number = 20
): Product[] => {
  const userMagnitude = calculateMagnitude(userPrefs);

  return products
    .map(product => {
      // Optimization: Calculate magnitude once if not already present
      const prodMag = product.magnitude || calculateMagnitude(product.scores);
      const similarity = calculateCosineSimilarity(userPrefs, product.scores, prodMag);
      
      // Magnitude Correction Principle:
      // If the user asks for high scores (High Magnitude) and the product has low scores (Low Magnitude),
      // pure cosine similarity might still yield 1.0 (perfect directional match).
      // We adjust the score to penalize "weak" products when "strong" ones are requested.
      
      let magnitudeAdjustment = 1.0;
      
      if (userMagnitude > 0) {
        // Calculate the ratio of product magnitude to user magnitude
        const ratio = prodMag / userMagnitude;
        
        if (ratio < 1.0) {
          // If product falls short of user expectations (e.g., User wants 10, Product gives 5),
          // we scale down the similarity score.
          // Using square root to make the penalty slightly less harsh than linear
          magnitudeAdjustment = Math.sqrt(ratio);
        }
        // If ratio >= 1.0 (Product exceeds or meets expectations), we don't penalize (Adjustment = 1.0).
      }

      // Final Score combines Directional Similarity (Cosine) and Magnitude Fulfillment
      const finalScore = similarity * magnitudeAdjustment;
      
      return {
        ...product,
        magnitude: prodMag,
        matchScore: finalScore
      };
    })
    .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0)) // Sort descending
    .slice(0, limit);
};