import React from 'react';
import { ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend } from 'recharts';
import { VectorScores } from '../types';

interface Props {
  userPrefs: VectorScores;
  productScores: VectorScores;
}

const ComparisonChart: React.FC<Props> = ({ userPrefs, productScores }) => {
  const data = [
    { subject: 'Resource', A: userPrefs.resourceConsumption, B: productScores.resourceConsumption, fullMark: 10 },
    { subject: 'Recycle', A: userPrefs.recyclability, B: productScores.recyclability, fullMark: 10 },
    { subject: 'Carbon', A: userPrefs.carbonFootprint, B: productScores.carbonFootprint, fullMark: 10 },
    { subject: 'Sustain', A: userPrefs.sustainability, B: productScores.sustainability, fullMark: 10 },
    { subject: 'Price', A: userPrefs.affordability, B: productScores.affordability, fullMark: 10 },
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
          <Radar
            name="My Preference"
            dataKey="A"
            stroke="#10b981"
            strokeWidth={2}
            fill="#10b981"
            fillOpacity={0.3}
          />
          <Radar
            name="Product Score"
            dataKey="B"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="#3b82f6"
            fillOpacity={0.3}
          />
          <Legend wrapperStyle={{ fontSize: '12px', marginTop: '5px' }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ComparisonChart;