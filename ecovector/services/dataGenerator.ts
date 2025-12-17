import { Product, VectorScores } from '../types';

const BRANDS = [
  'EcoLife', 'GreenTech', 'PureEarth', 'NatureBasics', 'FutureWear', 'ReCycle', 'BioHome', 
  'SustainCo', 'EarthFirst', 'Circular', 'RawLiving', 'SimpleGoods', 'UrbanEco', 'BluePlanet',
  'SolarSoul', 'Verde', 'Oasis', 'Element', 'Flux', 'Nova', 'Terra', 'Aura', 'Zenith', 'Pioneer'
];

const ADJECTIVES = [
  // Eco-friendly
  'Eco', 'Green', 'Solar', 'Bio', 'Recycled', 'Pure', 'Sustainable', 'Organic', 'Bamboo', 'Hemp', 
  'Reclaimed', 'Local', 'Minimal', 'Raw', 'Vintage', 'Ethical', 'Carbon-Neutral', 'Compostable',
  'Renewable', 'Zero-Waste', 'Non-Toxic', 'Natural', 'Earth', 'Forest', 'Ocean',
  // Non-eco / Neutral / Tech
  'Synthetic', 'Plastic', 'Disposable', 'Industrial', 'Luxury', 'Standard', 'Modern', 'Heavy', 
  'Composite', 'Glossy', 'Urban', 'Tech', 'Fast', 'Budget', 'Premium', 'Smart', 'Electric',
  'Digital', 'Polyester', 'Nylon', 'Acrylic', 'Vinyl', 'Single-Use', 'Compact', 'Ultra'
];

const NOUNS = [
  'Bottle', 'Bag', 'Lamp', 'Charger', 'Utensils', 'Notebook', 'Soap', 'T-Shirt', 'Shoes', 
  'Planter', 'Chair', 'Speaker', 'Phone Case', 'Rug', 'Toy', 'Headphones', 'Watch', 'Container',
  'Backpack', 'Cutlery', 'Straws', 'Toothbrush', 'Monitor', 'Keyboard', 'Desk', 'Wallet',
  'Sneakers', 'Jacket', 'Yoga Mat', 'Tumbler', 'Battery', 'Tablet', 'Thermostat', 'Bike',
  'Lamp', 'Kettle', 'Toaster', 'Blender', 'Mixer', 'Fan', 'Heater', 'Purifier', 'Mouse', 'Stand'
];

export const CATEGORIES = ['Home', 'Lifestyle', 'Tech', 'Fashion', 'Kitchen', 'Office', 'Kids', 'Outdoor', 'Beauty', 'Automotive'];

// Helper to generate random number between min and max (inclusive) with 1 decimal place
const randomScore = (min: number, max: number) => {
  const val = Math.random() * (max - min) + min;
  return Number(val.toFixed(1));
};

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const generateProducts = (): Product[] => {
  const products: Product[] = [];
  const TOTAL_PRODUCTS = 600; // Increased from 200 to 600 for denser vector space

  for (let i = 0; i < TOTAL_PRODUCTS; i++) {
    const category = CATEGORIES[randomInt(0, CATEGORIES.length - 1)];
    const brand = BRANDS[randomInt(0, BRANDS.length - 1)];
    const noun = NOUNS[randomInt(0, NOUNS.length - 1)];
    const adj = ADJECTIVES[randomInt(0, ADJECTIVES.length - 1)];
    
    // Naming pattern: "Brand Adjective Noun ModelNumber"
    const name = `${brand} ${adj} ${noun} ${randomInt(1, 9)}${String.fromCharCode(65 + randomInt(0, 5))}`;

    const archetypeRoll = Math.random();
    let scores: VectorScores;
    let descriptionType = "";

    if (archetypeRoll < 0.15) {
      // 1. The "Perfect" Eco Product (Very rare, expensive)
      scores = {
        resourceConsumption: randomScore(9.0, 10.0),
        recyclability: randomScore(9.0, 10.0),
        carbonFootprint: randomScore(9.0, 10.0),
        sustainability: randomScore(9.0, 10.0),
        affordability: randomScore(0.5, 3.0), // Very expensive
      };
      descriptionType = "Top-tier sustainable engineering with premium pricing.";
    } else if (archetypeRoll < 0.30) {
      // 2. Mass Market Cheap (Bad for environment, very cheap)
      scores = {
        resourceConsumption: randomScore(1.0, 4.0),
        recyclability: randomScore(1.0, 5.0),
        carbonFootprint: randomScore(1.0, 4.0),
        sustainability: randomScore(1.0, 4.0),
        affordability: randomScore(9.0, 10.0), 
      };
      descriptionType = "Mass-produced, highly affordable, but environmentally costly.";
    } else if (archetypeRoll < 0.60) {
      // 3. Specialists (High in 1-2 areas, mid/low in others) - IMPORTANT for diversity
      // This ensures that if a user biases towards ONE slider, these pop up.
      
      // Randomly pick a "specialty"
      const specialty = randomInt(0, 3);
      scores = {
        resourceConsumption: specialty === 0 ? randomScore(8.5, 10.0) : randomScore(3.0, 7.0),
        recyclability: specialty === 1 ? randomScore(8.5, 10.0) : randomScore(3.0, 7.0),
        carbonFootprint: specialty === 2 ? randomScore(8.5, 10.0) : randomScore(3.0, 7.0),
        sustainability: specialty === 3 ? randomScore(8.5, 10.0) : randomScore(3.0, 7.0),
        affordability: randomScore(4.0, 8.0),
      };
      descriptionType = "Specialized design focusing on specific environmental benefits.";
    } else if (archetypeRoll < 0.80) {
       // 4. "The Compromise" (Mid-range everything)
       scores = {
        resourceConsumption: randomScore(4.0, 7.0),
        recyclability: randomScore(4.0, 7.0),
        carbonFootprint: randomScore(4.0, 7.0),
        sustainability: randomScore(4.0, 7.0),
        affordability: randomScore(4.0, 7.0),
      };
      descriptionType = "Balanced performance across all metrics.";
    } else {
      // 5. Total Chaos / Noise (Completely random) - Fills the gaps
      scores = {
        resourceConsumption: randomScore(0.0, 10.0),
        recyclability: randomScore(0.0, 10.0),
        carbonFootprint: randomScore(0.0, 10.0),
        sustainability: randomScore(0.0, 10.0),
        affordability: randomScore(0.0, 10.0),
      };
      descriptionType = "Unique combination of characteristics.";
    }

    products.push({
      id: `prod-${i + 1}`,
      name: name,
      category,
      description: `A ${category.toLowerCase()} item. ${descriptionType}`,
      scores
    });
  }

  return products;
};