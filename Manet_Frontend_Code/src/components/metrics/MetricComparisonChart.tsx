import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList } from 'recharts';
import { Activity, Zap, Clock, TrendingUp } from 'lucide-react';
import { ComparisonResponse } from '../../types/api';

const MetricComparisonChart = ({ metrics }: { metrics: ComparisonResponse }) => {
  const [selectedMetric, setSelectedMetric] = useState('PDR');

  if (!metrics) return null;

  const hasEnergy = metrics.baseline_energy?.available && metrics.current_run_energy?.available;
  const currentRunLabel = metrics.maliciousNodes && metrics.maliciousNodes.length > 0 
    ? 'Trust-Aware Route'
    : 'Trust-Aware Route';

  const getChartData = () => {
    switch (selectedMetric) {
      case 'PDR':
        return [{
          name: 'PDR (%)',
          'Baseline': metrics.baseline?.pdr_percent || 0,
          [currentRunLabel]: metrics.attack?.pdr_percent || 0
        }];
      case 'Delay':
        return [{
          name: 'Delay (ms)',
          'Baseline': metrics.baseline?.mean_delay_ms || 0,
          [currentRunLabel]: metrics.attack?.mean_delay_ms || 0
        }];
      case 'Throughput':
        return [{
          name: 'Throughput (kbps)',
          'Baseline': metrics.baseline?.throughput_kbps || 0,
          [currentRunLabel]: metrics.attack?.throughput_kbps || 0
        }];
      case 'Energy':
        if (!hasEnergy) return [];
        const baselineNodes = metrics.baseline_energy?.nodes || [];
        const currentNodes = metrics.current_run_energy?.nodes || [];
        
        return currentNodes.map((nodeData) => {
          const bNode = baselineNodes.find(n => n.node_id === nodeData.node_id) || { residual_energy_percent: 0 };
          
          return {
            name: `Node ${nodeData.node_id}`,
            'Baseline': bNode.residual_energy_percent,
            [currentRunLabel]: nodeData.residual_energy_percent
          };
        });
      default:
        return [];
    }
  };

  const chartData = getChartData();
  const metricOptions = [
    { id: 'PDR', label: 'PDR', icon: Activity },
    { id: 'Delay', label: 'Delay', icon: Clock },
    { id: 'Throughput', label: 'Throughput', icon: TrendingUp },
    { id: 'Energy', label: 'Energy', icon: Zap },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-md border border-slate-100">
          <p className="font-bold text-slate-800 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 mb-1 text-sm font-medium">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: entry.fill }}></div>
              <span className="text-slate-600">{entry.name}:</span>
              <span className="text-slate-900">{entry.value.toFixed(2)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="bg-slate-50 px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg font-bold text-slate-800">Metric Comparison</h3>
        
        <div className="flex bg-slate-200/50 p-1 rounded-lg">
          {metricOptions.map(option => {
            const Icon = option.icon;
            const isSelected = selectedMetric === option.id;
            return (
              <button
                key={option.id}
                onClick={() => setSelectedMetric(option.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold transition-colors ${isSelected ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      
      <div className="p-5 flex-1 min-h-[350px]">
        {selectedMetric === 'Energy' && !hasEnergy ? (
          <div className="h-full flex items-center justify-center text-slate-500 bg-slate-50 rounded-xl border border-slate-100 font-medium min-h-[300px]">
            Energy Data Unavailable
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis domain={selectedMetric === 'Energy' ? [0, 100] : ['auto', 'auto']} />
              <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ paddingTop: '10px' }} />
              <Bar dataKey="Baseline" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={60}>
                <LabelList dataKey="Baseline" position="top" formatter={(val: any) => typeof val === 'number' ? val.toFixed(1) : val} fill="#475569" fontSize={12} />
              </Bar>
              <Bar dataKey={currentRunLabel} fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={60}>
                <LabelList dataKey={currentRunLabel} position="top" formatter={(val: any) => typeof val === 'number' ? val.toFixed(1) : val} fill="#475569" fontSize={12} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default MetricComparisonChart;
