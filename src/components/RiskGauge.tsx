import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface RiskGaugeProps {
  score: number; // 0 to 100
  riskCategory: 'Low' | 'Medium' | 'High';
}

const RiskGauge: React.FC<RiskGaugeProps> = ({ score, riskCategory }) => {
  // Data for the semi-circle
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ];

  // Determine color based on score
  // Higher score = Better (Green), Lower score = Worse (Red)
  const getColor = (s: number) => {
    if (s >= 75) return '#10b981'; // Green
    if (s >= 50) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  const activeColor = getColor(score);
  const cx = "50%";
  const cy = "100%";

  // Need a custom needle
  const iR = 60;
  const oR = 80;

  return (
    <div className="flex flex-col items-center justify-center w-full h-full relative">
      <div className="w-48 h-24 relative overflow-hidden">
        <ResponsiveContainer width="100%" height="200%">
          <PieChart>
            <Pie
              dataKey="value"
              startAngle={180}
              endAngle={0}
              data={data}
              cx={cx}
              cy={cy}
              innerRadius={iR}
              outerRadius={oR}
              stroke="none"
            >
              <Cell fill={activeColor} />
              <Cell fill="#e2e8f0" /> {/* Gray background for remaining */}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        {/* Score Text Overlay */}
        <div className="absolute bottom-0 w-full text-center">
             <span className={`text-3xl font-bold`} style={{ color: activeColor }}>
            {score}
          </span>
          <span className="text-slate-400 text-sm ml-1">/ 100</span>
        </div>
      </div>
      
      <div className="mt-2 text-center">
        <p className="text-sm text-slate-500 font-medium uppercase tracking-wide">
          Risk Level
        </p>
        <p className={`text-lg font-bold ${
            riskCategory === 'Low' ? 'text-green-600' : 
            riskCategory === 'Medium' ? 'text-amber-600' : 'text-red-600'
        }`}>
          {riskCategory}
        </p>
      </div>
    </div>
  );
};

export default RiskGauge;