import React, { useState, useEffect } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { BarChart3, Info } from 'lucide-react';
import MetricComparisonChart from '../components/metrics/MetricComparisonChart';

const PerformanceMetrics = () => {
  const { comparisonMetrics: metrics, loading, error } = useSimulation();

  if (loading) return <div className="p-10 text-slate-500 text-center">Loading Performance Metrics...</div>;
  if (error) return <div className="p-10 text-red-500 text-center">{error}</div>;
  if (!metrics || (!metrics.baseline && !metrics.attack)) {
    return <div className="p-10 text-slate-500 text-center">No simulation metrics data available. Run a simulation first.</div>;
  }

  const hasEnergy = metrics.baseline_energy?.available && metrics.current_run_energy?.available;
  
  const currentRunLabel = metrics.maliciousNodes && metrics.maliciousNodes.length > 0 
    ? `Trust-Aware Route (Attacker: ${metrics.maliciousNodes.join(', ')})`
    : 'Trust-Aware Route (Normal)';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Performance Metrics</h1>
          <p className="text-slate-500 mt-2 text-sm md:text-base">
            Detailed aggregate QoS metrics comparing the baseline configuration against the recovered Trust-Aware / Geographic route.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">PDR</p>
          <p className="text-2xl font-black tracking-tight text-slate-800">{metrics.attack?.pdr_percent?.toFixed(2) || '0.00'}%</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Throughput</p>
          <p className="text-2xl font-black tracking-tight text-slate-800">{metrics.attack?.throughput_kbps?.toFixed(2) || '0.00'} kbps</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Delay</p>
          <p className="text-2xl font-black tracking-tight text-slate-800">{metrics.attack?.mean_delay_ms?.toFixed(2) || '0.00'} ms</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Energy</p>
          <p className="text-2xl font-black tracking-tight text-slate-800">
            {metrics.current_run_energy?.available ? metrics.current_run_energy.average_percentage?.toFixed(2) + '%' : 'N/A'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Dynamic Metric Chart */}
        <MetricComparisonChart metrics={metrics} />

        {/* Metric Comparison Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="bg-slate-50 px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-600" />
            <h3 className="text-lg font-bold text-slate-800">Detailed Metrics</h3>
          </div>
          
          <div className="overflow-x-auto p-5">
            <table className="w-full text-left border-collapse min-w-[400px]">
              <thead>
                <tr className="border-b-2 border-slate-200">
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-1/4">Metric</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Baseline</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Recovered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 text-sm font-bold text-slate-800">PDR (%)</td>
                  <td className="py-4 px-4 text-sm text-slate-700 text-center font-medium">{metrics.baseline?.pdr_percent?.toFixed(2) || '0.00'}</td>
                  <td className="py-4 px-4 text-sm text-slate-700 text-center font-medium">{metrics.attack?.pdr_percent?.toFixed(2) || '0.00'}</td>
                </tr>
                <tr className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 text-sm font-bold text-slate-800">Delay (ms)</td>
                  <td className="py-4 px-4 text-sm text-slate-700 text-center font-medium">{metrics.baseline?.mean_delay_ms?.toFixed(2) || '0.00'}</td>
                  <td className="py-4 px-4 text-sm text-slate-700 text-center font-medium">{metrics.attack?.mean_delay_ms?.toFixed(2) || '0.00'}</td>
                </tr>
                <tr className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 text-sm font-bold text-slate-800">Throughput (kbps)</td>
                  <td className="py-4 px-4 text-sm text-slate-700 text-center font-medium">{metrics.baseline?.throughput_kbps?.toFixed(2) || '0.00'}</td>
                  <td className="py-4 px-4 text-sm text-slate-700 text-center font-medium">{metrics.attack?.throughput_kbps?.toFixed(2) || '0.00'}</td>
                </tr>
                <tr className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 text-sm font-bold text-slate-800">Residual Energy (%)</td>
                  <td className="py-4 px-4 text-sm text-slate-700 text-center font-medium">
                    {metrics.baseline_energy?.available ? metrics.baseline_energy.average_percentage?.toFixed(2) : 'N/A'}
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-700 text-center font-medium">
                    {metrics.current_run_energy?.available ? metrics.current_run_energy.average_percentage?.toFixed(2) : 'N/A'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceMetrics;
