import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import { BarChart3, ShieldCheck, Zap, Timer, BatteryCharging, ArrowUpRight, TrendingUp } from 'lucide-react';
import MetricComparisonChart from '../components/metrics/MetricComparisonChart';

const PerformanceMetrics = () => {
  const { comparisonMetrics: metrics, loading, error } = useSimulation();

  if (loading) return <div className="p-10 text-[#777B8C] text-center font-medium">Loading Performance Metrics...</div>;
  if (error) return <div className="p-10 text-[#D92D41] text-center font-medium">{error}</div>;
  if (!metrics || (!metrics.baseline && !metrics.attack)) {
    return (
      <div className="p-10 text-center max-w-2xl mx-auto bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] mt-8">
        <BarChart3 className="w-12 h-12 text-[#5141C9] mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#252A42]">No Performance Data Available</h2>
        <p className="text-[#777B8C] mt-2 text-sm">Run a simulation first to populate QoS metrics and comparative charts.</p>
      </div>
    );
  }

  const pdrVal = metrics.attack?.pdr_percent ?? 0;
  const throughputVal = metrics.attack?.throughput_kbps ?? 0;
  const delayVal = metrics.attack?.mean_delay_ms ?? 0;
  const energyVal = metrics.current_run_energy?.available ? metrics.current_run_energy.average_percentage : null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight">Quality of Service (QoS) & Energy Analytics</h1>
          <p className="text-[#777B8C] mt-1 text-sm font-normal">Comprehensive benchmark comparing standard baseline AODV versus Trust-Aware recovered routing</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8EAF2] text-xs font-semibold text-[#252A42] shadow-xs">
            <TrendingUp className="w-4 h-4 text-[#0D824B]" />
            <span>QoS Evaluation Active</span>
          </div>
        </div>
      </div>

      {/* Top 4 KPI Cards matching reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Packet Delivery Ratio</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">{pdrVal.toFixed(2)}%</p>
            <span className="text-xs text-[#777B8C] font-medium">end-to-end packet delivery</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#E6F7EF] text-[#0D824B]">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Network Throughput</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">{throughputVal.toFixed(2)} <span className="text-base text-[#777B8C] font-sans">kbps</span></p>
            <span className="text-xs text-[#777B8C] font-medium">effective transmission bandwidth</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#EEF2FF] text-[#5141C9]">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Mean End-to-End Delay</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">{delayVal.toFixed(2)} <span className="text-base text-[#777B8C] font-sans">ms</span></p>
            <span className="text-xs text-[#777B8C] font-medium">average transit latency</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#EEF2FF] text-[#5141C9]">
            <Timer className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Residual Node Energy</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">{energyVal != null ? `${energyVal.toFixed(2)}%` : 'N/A'}</p>
            <span className="text-xs text-[#777B8C] font-medium">network-wide battery conservation</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#E6F7EF] text-[#0D824B]">
            <BatteryCharging className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main 2-Column Analytics Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        
        {/* Dynamic Metric Chart Card */}
        <div className="h-full">
          <MetricComparisonChart metrics={metrics} />
        </div>

        {/* Metric Comparison Table Card */}
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] overflow-hidden flex flex-col h-full">
          <div className="bg-white px-6 py-5 border-b border-[#E8EAF2] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2.5 rounded-xl text-[#5141C9]">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#252A42]">Detailed Comparative Benchmark</h3>
                <p className="text-xs text-[#777B8C] mt-0.5">Quantitative evaluation against baseline AODV</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#E6F7EF] border border-[#B7EBD0] text-[#0D824B]">
              Verified Run
            </span>
          </div>
          
          <div className="p-6">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EAF2] bg-[#F5F6FC]">
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#777B8C] uppercase tracking-wider rounded-l-xl">QoS Parameter</th>
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#777B8C] uppercase tracking-wider text-center">Baseline Routing</th>
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#777B8C] uppercase tracking-wider text-center rounded-r-xl">Recovered Route</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAF2]">
                <tr className="hover:bg-[#F5F6FC]/60 transition-colors">
                  <td className="py-4 px-4 text-sm font-bold text-[#252A42]">Packet Delivery Ratio (PDR)</td>
                  <td className="py-4 px-4 text-sm text-[#777B8C] text-center font-mono font-medium">{metrics.baseline?.pdr_percent?.toFixed(2) || '0.00'}%</td>
                  <td className="py-4 px-4 text-sm text-[#5141C9] text-center font-mono font-bold">{metrics.attack?.pdr_percent?.toFixed(2) || '0.00'}%</td>
                </tr>
                <tr className="hover:bg-[#F5F6FC]/60 transition-colors">
                  <td className="py-4 px-4 text-sm font-bold text-[#252A42]">Mean End-to-End Delay</td>
                  <td className="py-4 px-4 text-sm text-[#777B8C] text-center font-mono font-medium">{metrics.baseline?.mean_delay_ms?.toFixed(2) || '0.00'} ms</td>
                  <td className="py-4 px-4 text-sm text-[#5141C9] text-center font-mono font-bold">{metrics.attack?.mean_delay_ms?.toFixed(2) || '0.00'} ms</td>
                </tr>
                <tr className="hover:bg-[#F5F6FC]/60 transition-colors">
                  <td className="py-4 px-4 text-sm font-bold text-[#252A42]">Effective Throughput</td>
                  <td className="py-4 px-4 text-sm text-[#777B8C] text-center font-mono font-medium">{metrics.baseline?.throughput_kbps?.toFixed(2) || '0.00'} kbps</td>
                  <td className="py-4 px-4 text-sm text-[#5141C9] text-center font-mono font-bold">{metrics.attack?.throughput_kbps?.toFixed(2) || '0.00'} kbps</td>
                </tr>
                <tr className="hover:bg-[#F5F6FC]/60 transition-colors">
                  <td className="py-4 px-4 text-sm font-bold text-[#252A42]">Average Residual Energy</td>
                  <td className="py-4 px-4 text-sm text-[#777B8C] text-center font-mono font-medium">
                    {metrics.baseline_energy?.available ? metrics.baseline_energy.average_percentage?.toFixed(2) + '%' : 'N/A'}
                  </td>
                  <td className="py-4 px-4 text-sm text-[#5141C9] text-center font-mono font-bold">
                    {metrics.current_run_energy?.available ? metrics.current_run_energy.average_percentage?.toFixed(2) + '%' : 'N/A'}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Benchmark Insight Card */}
            <div className="mt-6 p-4 rounded-xl bg-[#F5F6FC] border border-[#E8EAF2] flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#252A42]">Trust-Aware Recovery Gain</p>
                <p className="text-[11px] text-[#777B8C] mt-0.5">Restricts untrusted nodes from forwarding path, ensuring uninterrupted delivery.</p>
              </div>
              <span className="text-xs font-bold text-[#0D824B] bg-[#E6F7EF] border border-[#B7EBD0] px-2.5 py-1 rounded-lg">
                Protected Path
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default PerformanceMetrics;
