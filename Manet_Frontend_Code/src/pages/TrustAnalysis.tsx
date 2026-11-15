import React, { useState } from 'react';
import { BrainCircuit, ShieldAlert, ShieldCheck, AlertTriangle, Search } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { TrustNode } from '../types/api';

const TrustAnalysis = () => {
  const { trust: data, loading } = useSimulation();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  if (loading) return <div className="p-10 text-[#777B8C] text-center font-medium">Loading Trust Analytics...</div>;

  if (!data || data.status !== 'completed' || !data.trace_available) {
    return (
      <div className="p-10 text-center max-w-2xl mx-auto bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] mt-8">
        <AlertTriangle className="w-12 h-12 text-[#B45309] mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#252A42]">No Trust Data Available</h2>
        <p className="text-[#777B8C] mt-2 text-sm">
          {data?.lstm_reason || 'Run a simulation to generate dynamic trust evaluation data.'}
        </p>
      </div>
    );
  }

  const nodes = data.nodes || [];
  const avgTrust = nodes.length > 0 
    ? (nodes.reduce((acc, curr) => acc + (curr.predicted_trust_score ?? (curr as any).trust_score ?? 0), 0) / nodes.length)
    : 0;

  const maliciousCount = nodes.filter(n => n.predicted_malicious).length;
  const groundTruthCount = data.run_config?.maliciousNodes?.length ?? 0;

  // Filtered nodes based on search & toolbar dropdowns
  const filteredNodes = nodes.filter(node => {
    const matchesSearch = searchQuery === '' || 
      `node ${node.node}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (node.role && node.role.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole = roleFilter === 'All' || node.role?.toLowerCase() === roleFilter.toLowerCase();
    
    const isMalicious = node.predicted_malicious;
    const matchesStatus = statusFilter === 'All' || 
      (statusFilter === 'Trusted' && !isMalicious) ||
      (statusFilter === 'Malicious' && isMalicious);

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Page Header matching reference */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight">Trust Analysis & Behavior Model</h1>
          <p className="text-[#777B8C] mt-1 text-sm font-normal">Real-time inference using the trained PyTorch LSTM model on actual NS-3 network-layer features</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8EAF2] text-xs font-semibold text-[#252A42] shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#0D824B]"></span>
            <span>LSTM Inference Active</span>
          </div>
        </div>
      </div>

      {/* Top 4 Symmetrical KPI Cards matching reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Network Average Trust</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">{avgTrust.toFixed(4)}</p>
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-bold ${avgTrust >= 0.5 ? "text-[#0D824B]" : "text-[#D92D41]"}`}>
                {avgTrust >= 0.5 ? "▲ Above Threshold" : "▼ Sub-optimal"}
              </span>
              <span className="text-xs text-[#777B8C]">across all active nodes</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#EEF2FF] text-[#5141C9]">
            <BrainCircuit className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Decision Threshold</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">0.5000</p>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#5141C9]">● Fixed Policy</span>
              <span className="text-xs text-[#777B8C]">trust score cutoff boundary</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#EEF2FF] text-[#5141C9]">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Predicted Malicious</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#D92D41] tracking-tight font-mono mb-2">{maliciousCount}</p>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#D92D41]">● Isolated</span>
              <span className="text-xs text-[#777B8C]">identified by LSTM model</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#FCEAEC] text-[#D92D41]">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Ground Truth Attackers</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">{groundTruthCount}</p>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#0D824B]">● Simulation Config</span>
              <span className="text-xs text-[#777B8C]">configured NS-3 drops</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#E6F7EF] text-[#0D824B]">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Enterprise Data Table Section matching reference */}
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] overflow-hidden">
        
        {/* Table Filter Toolbar matching reference image */}
        <div className="p-5 border-b border-[#E8EAF2] flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search input with icon */}
          {/* <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#777B8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search nodes by ID, role..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#F5F6FC] border border-[#E8EAF2] rounded-xl text-xs sm:text-sm text-[#252A42] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5141C9]/20 focus:border-[#5141C9] transition-all"
            />
          </div> */}

          {/* Filter Dropdowns on Right */}
          <div className="flex items-center gap-3 w-full md:w-auto flex-wrap justify-end">
            <select
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
              className="px-3 py-2 bg-[#F5F6FC] border border-[#E8EAF2] rounded-xl text-xs font-semibold text-[#252A42] focus:outline-none focus:bg-white cursor-pointer"
            >
              <option value="All">All Roles</option>
              <option value="Source">Source</option>
              <option value="Destination">Destination</option>
              <option value="Relay">Relay</option>
              <option value="Malicious">Malicious</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-[#F5F6FC] border border-[#E8EAF2] rounded-xl text-xs font-semibold text-[#252A42] focus:outline-none focus:bg-white cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Trusted">Trusted</option>
              <option value="Malicious">Malicious</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#252A42]">
            <thead className="bg-[#F5F6FC] text-[#777B8C] font-semibold text-xs uppercase tracking-wider border-b border-[#E8EAF2]">
              <tr>
                <th className="px-6 py-4">Node</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Trust Score</th>
                <th className="px-6 py-4">LSTM Classification</th>
                <th className="px-6 py-4">Ground Truth</th>
                <th className="px-6 py-4 text-right">Traffic Telemetry (Rx / Fw / Drop)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAF2]">
              {filteredNodes.length > 0 ? (
                filteredNodes.map((node: TrustNode) => {
                  const score = typeof node.predicted_trust_score === 'number'
                    ? node.predicted_trust_score
                    : typeof (node as any).trust_score === 'number'
                    ? (node as any).trust_score
                    : null;

                  return (
                    <tr key={node.node} className="hover:bg-[#F5F6FC]/60 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <span className="font-bold text-[#252A42] block leading-tight">Node {node.node}</span>
                          <span className="text-[11px] text-[#777B8C]">Ad-hoc Relay</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                          node.role === 'source' ? 'bg-[#EEF2FF] text-[#5141C9] border border-[#E0E7FF]' :
                          node.role === 'destination' ? 'bg-[#E6F7EF] text-[#0D824B] border border-[#B7EBD0]' :
                          node.role === 'malicious' ? 'bg-[#FCEAEC] text-[#D92D41] border border-[#F8BCC3]' :
                          'bg-[#F5F6FC] text-[#777B8C] border border-[#E8EAF2]'
                        }`}>
                          {node.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-[#252A42] text-sm">
                            {score != null ? score.toFixed(4) : 'N/A'}
                          </span>
                          {score != null && (
                            <div className="w-16 h-1.5 bg-[#F5F6FC] rounded-full overflow-hidden border border-[#E8EAF2]">
                              <div 
                                className={`h-full rounded-full ${score >= 0.5 ? 'bg-[#0D824B]' : 'bg-[#D92D41]'}`}
                                style={{ width: `${Math.min(100, Math.max(0, score * 100))}%` }}
                              ></div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {node.predicted_malicious == null ? (
                          <span className="text-[#9CA3AF]">N/A</span>
                        ) : node.predicted_malicious ? (
                          <span className="inline-flex items-center gap-1.5 bg-[#FCEAEC] border border-[#F8BCC3] text-[#D92D41] px-3 py-1 rounded-full text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D92D41]"></span>
                            Malicious
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 bg-[#E6F7EF] border border-[#B7EBD0] text-[#0D824B] px-3 py-1 rounded-full text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0D824B]"></span>
                            Trusted
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {node.ground_truth_malicious ? (
                          <span className="inline-flex items-center text-[#D92D41] font-bold text-xs bg-[#FCEAEC] px-2.5 py-0.5 rounded-full">
                            Malicious
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[#777B8C] font-semibold text-xs bg-[#F5F6FC] px-2.5 py-0.5 rounded-full">
                            Normal
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right text-[#777B8C] font-mono text-xs font-medium">
                        <span className="text-[#0D824B] font-bold">{node.rx ?? '-'}</span> / <span className="text-[#5141C9] font-bold">{node.fw ?? '-'}</span> / <span className="text-[#D92D41] font-bold">{node.drop ?? '-'}</span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#777B8C] text-sm">
                    No nodes match the selected search and filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-4 px-6 border-t border-[#E8EAF2] flex items-center justify-between bg-white">
          <p className="text-xs font-medium text-[#777B8C]">
            Showing <span className="font-bold text-[#252A42]">1-{filteredNodes.length}</span> of <span className="font-bold text-[#252A42]">{nodes.length}</span> nodes
          </p>
        </div>

      </div>

    </div>
  );
};

export default TrustAnalysis;
