import React, { useState, useEffect, useMemo } from 'react';
import { 
  Leaf, 
  Recycle, 
  Wind, 
  Globe, 
  DollarSign, 
  Search, 
  Activity, 
  Info, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  Zap,
  Filter
} from 'lucide-react';
import { Product, VectorScores } from './types';
import { generateProducts, CATEGORIES } from './services/dataGenerator';
import { getRecommendations } from './services/vectorMath';
import { analyzeProductMatch } from './services/geminiService';
import ComparisonChart from './components/RadarChart';

// Initial state for inputs
const initialPrefs: VectorScores = {
  resourceConsumption: 5,
  recyclability: 5,
  carbonFootprint: 5,
  sustainability: 5,
  affordability: 5,
};

const CriteriaSlider = ({ 
  label, 
  value, 
  onChange, 
  icon: Icon, 
  color,
  minLabel,
  maxLabel
}: { 
  label: string; 
  value: number; 
  onChange: (val: number) => void; 
  icon: any; 
  color: string;
  minLabel: string;
  maxLabel: string;
}) => (
  <div className="mb-6">
    <div className="flex justify-between items-center mb-2">
      <div className="flex items-center gap-2">
        <div className={`p-1.5 rounded-lg ${color} text-white`}>
          <Icon size={16} />
        </div>
        <span className="font-medium text-slate-700">{label}</span>
      </div>
      <span className={`text-sm font-bold px-2 py-0.5 rounded ${value >= 8 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
        {value} / 10
      </span>
    </div>
    <input
      type="range"
      min="0"
      max="10"
      step="0.5"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
    />
    <div className="flex justify-between text-xs text-slate-400 mt-1 font-medium">
      <span>{minLabel}</span>
      <span>{maxLabel}</span>
    </div>
  </div>
);

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [userPrefs, setUserPrefs] = useState<VectorScores>(initialPrefs);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [activeTab, setActiveTab] = useState<'inputs' | 'results'>('inputs');

  // Initialize data
  useEffect(() => {
    const data = generateProducts();
    setProducts(data);
  }, []);

  const handleUpdatePref = (key: keyof VectorScores, val: number) => {
    setUserPrefs(prev => ({ ...prev, [key]: val }));
  };

  const optimizeForEnvironment = () => {
    setUserPrefs(prev => ({
      ...prev,
      resourceConsumption: 10,
      recyclability: 10,
      carbonFootprint: 10,
      sustainability: 10,
      // We leave affordability as is, or reset it to neutral
    }));
  };

  const runRecommendations = () => {
    // 1. Filter by Category first
    let filteredProducts = products;
    if (selectedCategory !== 'All') {
      filteredProducts = products.filter(p => p.category === selectedCategory);
    }

    // 2. Run Vector Math on the filtered set
    const results = getRecommendations(userPrefs, filteredProducts);
    
    setRecommendations(results);
    setActiveTab('results');
    setExpandedId(null);
    setAiAnalysis(null);
  };

  const handleExpand = (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      setAiAnalysis(null); // Reset AI analysis for new selection
    }
  };

  const triggerAiAnalysis = async (product: Product) => {
    setLoadingAi(true);
    const result = await analyzeProductMatch(product, userPrefs);
    setAiAnalysis(result);
    setLoadingAi(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* Sidebar / Inputs Section */}
      <aside className={`md:w-96 w-full bg-white border-r border-slate-200 p-6 flex flex-col h-screen overflow-y-auto fixed md:sticky top-0 z-20 transition-transform duration-300 ${activeTab === 'results' ? '-translate-x-full md:translate-x-0 hidden md:flex' : 'flex'}`}>
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600">
              <Leaf size={24} />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">EcoVector</h1>
          </div>
          <p className="text-slate-500 text-sm mb-4">
            Adjust the sliders to define your ideal product vector.
          </p>
          
          <button 
            onClick={optimizeForEnvironment}
            className="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 border border-emerald-200"
          >
            <Sparkles size={14} />
            Preset: Max Eco-Friendliness
          </button>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Filter size={16} className="text-slate-500" />
            <span className="font-medium text-slate-700">Category</span>
          </div>
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3 px-4 pr-8 rounded-xl leading-tight focus:outline-none focus:bg-white focus:border-emerald-500 transition-colors"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
              <ChevronDown size={16} />
            </div>
          </div>
        </div>

        <div className="flex-1">
          <CriteriaSlider 
            label="Resource Efficiency" 
            value={userPrefs.resourceConsumption} 
            onChange={(v) => handleUpdatePref('resourceConsumption', v)}
            icon={Activity}
            color="bg-blue-500"
            minLabel="High Waste"
            maxLabel="Efficient"
          />
          <CriteriaSlider 
            label="Recyclability" 
            value={userPrefs.recyclability} 
            onChange={(v) => handleUpdatePref('recyclability', v)}
            icon={Recycle}
            color="bg-amber-500"
            minLabel="Single Use"
            maxLabel="Fully Circular"
          />
          <CriteriaSlider 
            label="Carbon Footprint" 
            value={userPrefs.carbonFootprint} 
            onChange={(v) => handleUpdatePref('carbonFootprint', v)}
            icon={Wind}
            color="bg-slate-600"
            minLabel="High Emissions"
            maxLabel="Carbon Neutral"
          />
          <CriteriaSlider 
            label="Sustainability" 
            value={userPrefs.sustainability} 
            onChange={(v) => handleUpdatePref('sustainability', v)}
            icon={Globe}
            color="bg-emerald-500"
            minLabel="Short-term"
            maxLabel="Ethical / Long-term"
          />
          <div className="my-4 border-t border-slate-100"></div>
          <CriteriaSlider 
            label="Affordability" 
            value={userPrefs.affordability} 
            onChange={(v) => handleUpdatePref('affordability', v)}
            icon={DollarSign}
            color="bg-rose-500"
            minLabel="Expensive"
            maxLabel="Budget Friendly"
          />
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100">
          <button 
            onClick={runRecommendations}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-lg shadow-emerald-200 transition-all flex justify-center items-center gap-2"
          >
            <Search size={20} />
            Find Matches
          </button>
        </div>
      </aside>

      {/* Main Content / Results */}
      <main className={`flex-1 p-4 md:p-8 overflow-y-auto h-screen ${activeTab === 'inputs' ? 'hidden md:block' : 'block'}`}>
        
        {/* Mobile Header for Results */}
        <div className="md:hidden flex items-center mb-4 pb-4 border-b border-slate-200">
           <button onClick={() => setActiveTab('inputs')} className="text-slate-500 mr-4">
             ← Back
           </button>
           <h2 className="font-bold text-lg">Results</h2>
        </div>

        {recommendations.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <Activity size={40} className="text-slate-300" />
            </div>
            <p className="text-lg">Select a category, adjust sliders, and click "Find Matches"</p>
            <div className="mt-8 max-w-md text-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-700 mb-2 flex items-center justify-center gap-2">
                <Info size={16} /> Vector Matching
              </h3>
              <p className="text-sm text-slate-500">
                We use <strong>Cosine Similarity</strong> to find products that share the same direction as your preferences.
                <br/><br/>
                Setting sliders to the right (10) tells the system you want products optimized for that attribute (e.g. Max Recyclability).
              </p>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="text-3xl font-bold text-slate-800">Top Matches</h2>
                <div className="flex items-center gap-2 mt-1">
                   <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">
                     {selectedCategory}
                   </span>
                   <p className="text-slate-500">Found {recommendations.length} products aligned with your values.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {recommendations.map((item, index) => {
                const isExpanded = expandedId === item.id;
                const score = (item.matchScore || 0) * 100;
                
                return (
                  <div 
                    key={item.id} 
                    className={`bg-white rounded-xl border transition-all duration-300 overflow-hidden ${isExpanded ? 'border-emerald-500 ring-1 ring-emerald-500 shadow-lg' : 'border-slate-200 hover:border-emerald-300 hover:shadow-md'}`}
                  >
                    <div 
                      onClick={() => handleExpand(item.id)}
                      className="p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center cursor-pointer"
                    >
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 font-bold text-lg shrink-0">
                        {index + 1}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-lg text-slate-800">{item.name}</h3>
                            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full uppercase tracking-wider">
                              {item.category}
                            </span>
                          </div>
                          <div className="text-right sm:hidden">
                            <span className="text-2xl font-bold text-emerald-600">{score.toFixed(1)}%</span>
                            <p className="text-xs text-slate-400">Match</p>
                          </div>
                        </div>
                      </div>

                      <div className="hidden sm:block text-right shrink-0">
                         <span className="text-3xl font-bold text-emerald-600">{score.toFixed(1)}%</span>
                         <p className="text-xs text-slate-400 uppercase tracking-wide">Match Score</p>
                      </div>

                      <div className="text-slate-400 shrink-0">
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-6 pb-6 pt-2 border-t border-slate-100 bg-slate-50/50">
                        <div className="flex flex-col lg:flex-row gap-8">
                          
                          {/* Left: Stats & Chart */}
                          <div className="flex-1">
                            <h4 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
                              <Activity size={16} /> Vector Alignment
                            </h4>
                            <div className="bg-white rounded-lg p-4 border border-slate-100 shadow-sm">
                               <ComparisonChart userPrefs={userPrefs} productScores={item.scores} />
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                               <div className="bg-white p-3 rounded border border-slate-100">
                                  <span className="block text-slate-400 text-xs">Sustainability Score</span>
                                  <span className="font-mono font-medium">{item.scores.sustainability.toFixed(1)}/10</span>
                               </div>
                               <div className="bg-white p-3 rounded border border-slate-100">
                                  <span className="block text-slate-400 text-xs">Carbon Efficiency</span>
                                  <span className="font-mono font-medium">{item.scores.carbonFootprint.toFixed(1)}/10</span>
                               </div>
                            </div>
                          </div>

                          {/* Right: AI Analysis */}
                          <div className="flex-1 flex flex-col">
                            <h4 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
                              <Sparkles size={16} className="text-purple-500" /> 
                              Gemini Eco-Analysis
                            </h4>
                            
                            <div className="flex-1 bg-white rounded-lg border border-slate-100 p-5 shadow-sm">
                              {aiAnalysis ? (
                                <div className="prose prose-sm text-slate-600 animate-in fade-in duration-500">
                                  <p>{aiAnalysis}</p>
                                </div>
                              ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center py-6">
                                  <p className="text-slate-400 text-sm mb-4">
                                    Use AI to understand why this product's vector aligns with your specific ethical and economic constraints.
                                  </p>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); triggerAiAnalysis(item); }}
                                    disabled={loadingAi}
                                    className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                                  >
                                    {loadingAi ? (
                                      <>
                                        <div className="animate-spin h-4 w-4 border-2 border-purple-600 border-t-transparent rounded-full"></div>
                                        Analyzing Vector...
                                      </>
                                    ) : (
                                      <>
                                        <Sparkles size={16} />
                                        Generate Insight
                                      </>
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;