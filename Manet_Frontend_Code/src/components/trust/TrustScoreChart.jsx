import React from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

const TrustScoreChart = ({ trustData, isTimeSeries }) => {
  if (isTimeSeries) {
    const chartData = trustData.timeSteps.map((time, index) => {
      const dataPoint = { time };
      trustData.scores.forEach(scoreObj => {
        dataPoint[scoreObj.nodeId] = scoreObj.history[index];
      });
      return dataPoint;
    });

    return (
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 h-fit flex flex-col">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Trust Score Trends (Time-Series)</h3>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="time" label={{ value: 'Simulation Time', position: 'insideBottom', offset: -5, fontSize: 10 }} stroke="#64748b" tick={{fill: '#64748b', fontSize: 10}} tickMargin={5} />
              <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} stroke="#64748b" tick={{fill: '#64748b', fontSize: 10}} tickFormatter={(val) => `${(val * 100).toFixed(0)}%`} />
              <Tooltip 
                formatter={(value) => [typeof value === 'number' ? `${(value * 100).toFixed(2)}%` : value, 'Trust Score']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px', padding: '4px 8px' }} 
              />
              <Legend verticalAlign="top" height={24} wrapperStyle={{ fontSize: '10px' }} />
              {trustData.scores.map((scoreObj, i) => (
                <Line 
                  key={scoreObj.nodeId} 
                  type="monotone" 
                  dataKey={scoreObj.nodeId} 
                  name={`Node ${scoreObj.nodeId}`} 
                  stroke={scoreObj.isConfiguredAttacker ? '#ef4444' : i % 2 === 0 ? '#3b82f6' : '#10b981'} 
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // Current cross-sectional data (Bar Chart)
  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 h-fit flex flex-col overflow-hidden">
      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Current Node Trust</h3>
      <div className="h-52 w-full overflow-x-auto pb-2">
        <div style={{ minWidth: `${Math.max(100, trustData.scores.length * 8)}%`, height: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trustData.scores} margin={{ top: 25, right: 10, left: -15, bottom: 15 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="nodeId" tickFormatter={(val) => `Node ${val}`} stroke="#64748b" tick={{fill: '#64748b', fontSize: 11}} tickMargin={10} interval={0} />
              <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} stroke="#64748b" tick={{fill: '#64748b', fontSize: 11}} tickFormatter={(val) => `${(val * 100).toFixed(0)}%`} />
              <Tooltip 
                formatter={(value) => [(value == null ? 'Unavailable' : (typeof value === 'number' ? `${(value * 100).toFixed(2)}%` : value)), 'Trust Score']}
                labelFormatter={(label) => `Node ${label}`}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px', padding: '6px 10px' }} 
              />
              <Bar 
                dataKey="score" 
                radius={[4, 4, 0, 0]} 
                maxBarSize={45} 
                label={{ position: 'top', formatter: (value) => value != null ? `${(value * 100).toFixed(2)}%` : '', fill: '#64748b', fontSize: 10, dy: -5 }}
              >
                {trustData.scores.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.isConfiguredAttacker ? '#ef4444' : entry.score == null ? '#cbd5e1' : '#10b981'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default TrustScoreChart;
