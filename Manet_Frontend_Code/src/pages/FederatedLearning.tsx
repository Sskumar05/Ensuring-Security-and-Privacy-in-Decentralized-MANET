import React, { useState } from 'react';
import { Database, Network, Users, RefreshCw, ShieldCheck, BarChart3, Presentation, Clock, Search } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import FLTrainingProgress from '../components/federated/FLTrainingProgress';

const FederatedLearning = () => {
  const {
    flStatus: status,
    flRounds: rounds,
    flClients: clients,
    loading,
    error,
    lastRefresh,
    refreshAll: loadData
  } = useSimulation();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  if (loading && !status) return <div className="p-10 text-[#777B8C] text-center font-medium">Loading Federated Learning Telemetry...</div>;
  
  if (!status || status.status === 'unknown' || error) {
    return (
      <div className="p-10 text-center max-w-2xl mx-auto bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] mt-8">
        <Database className="w-12 h-12 text-[#5141C9] mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#252A42]">Federated Learning Simulation</h2>
        <p className="text-[#777B8C] mt-2 text-sm">No FL telemetry available. Run a simulation that generates FL metrics to view privacy-preserving federated aggregation.</p>
      </div>
    );
  }

  const finalAccuracy = rounds.length > 0 ? rounds[rounds.length - 1].global_accuracy : 0;
  const finalLoss = rounds.length > 0 ? rounds[rounds.length - 1].global_loss : 0;

  const filteredClients = clients.filter(c => {
    const matchesSearch = searchQuery === '' || `client ${c.client_id}`.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight">Federated Learning & Privacy Analytics</h1>
          <p className="text-[#777B8C] mt-1 text-sm font-normal">Decentralized collaborative model aggregation (FedAvg) across distributed ad-hoc nodes</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {lastRefresh && (
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#777B8C] font-semibold bg-white px-3.5 py-2.5 rounded-xl border border-[#E8EAF2] shadow-xs">
              <Clock className="w-3.5 h-3.5 text-[#5141C9]" />
              <span>{lastRefresh.toLocaleTimeString()}</span>
            </div>
          )}
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#5141C9] hover:bg-[#4334AF] text-white rounded-xl text-sm font-semibold shadow-md shadow-[#5141C9]/20 transition-all disabled:opacity-50 cursor-pointer active:scale-[0.98]"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh FL Data</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Cards matching reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Global Model State</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight capitalize mb-2">{status.status}</p>
            <span className="text-xs text-[#777B8C] font-medium">federated aggregation finished</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#EEF2FF] text-[#5141C9]">
            <Network className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Active Clients</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">{status.clients || 0}</p>
            <span className="text-xs text-[#777B8C] font-medium">distributed ad-hoc learners</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#E6F7EF] text-[#0D824B]">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Global Training Rounds</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight font-mono mb-2">{status.rounds || 0}</p>
            <span className="text-xs text-[#777B8C] font-medium">weight synchronization cycles</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#EEF2FF] text-[#5141C9]">
            <RefreshCw className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] p-5.5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Aggregation Engine</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight mb-2">FedAvg</p>
            <span className="text-xs text-[#777B8C] font-medium">Federated Averaging protocol</span>
          </div>
          <div className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center bg-[#FFF4DF] text-[#B45309]">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Middle Grid Row: Charts & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {rounds.length > 0 && <FLTrainingProgress rounds={rounds} />}

        {/* Federated Learning Summary Card */}
        <div className="bg-white p-6 rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] self-start">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E8EAF2]">
            <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-xl text-[#5141C9]">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#252A42]">Federated Metrics Summary</h2>
              <p className="text-xs text-[#777B8C] mt-0.5">Global convergence parameters</p>
            </div>
          </div>
          
          <div className="space-y-3.5">
            <div className="flex items-center justify-between py-1.5 border-b border-[#E8EAF2]/60">
              <span className="text-sm text-[#777B8C] font-medium">Participating Clients</span>
              <span className="text-sm font-bold text-[#252A42] font-mono">{status.clients || 0} nodes</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#E8EAF2]/60">
              <span className="text-sm text-[#777B8C] font-medium">Completed Rounds</span>
              <span className="text-sm font-bold text-[#252A42] font-mono">{status.rounds || 0} rounds</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#E8EAF2]/60">
              <span className="text-sm text-[#777B8C] font-medium">Final Global Accuracy</span>
              <span className="text-sm font-bold text-[#0D824B] font-mono">{(finalAccuracy).toFixed(4)}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#E8EAF2]/60">
              <span className="text-sm text-[#777B8C] font-medium">Final Global Loss</span>
              <span className="text-sm font-bold text-[#5141C9] font-mono">{(finalLoss).toFixed(4)}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#E8EAF2]/60">
              <span className="text-sm text-[#777B8C] font-medium">Aggregation Method</span>
              <span className="text-sm font-bold text-[#252A42]">FedAvg</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#E8EAF2]/60">
              <span className="text-sm text-[#777B8C] font-medium">Privacy Safeguards</span>
              <span className="text-sm font-bold text-[#0D824B]">Differential Privacy (DP)</span>
            </div>
            <div className="flex items-center justify-between py-2 pt-2">
              <span className="text-sm text-[#777B8C] font-medium">Training State</span>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F7EF] border border-[#B7EBD0] text-[#0D824B] text-xs font-bold capitalize">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D824B]"></span>
                {status.status}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Client Table matching reference layout */}
      {clients.length > 0 && (
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2] overflow-hidden">
          
          {/* Table Toolbar */}
          <div className="p-5 border-b border-[#E8EAF2] flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[#777B8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Search clients by ID..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#F5F6FC] border border-[#E8EAF2] rounded-xl text-xs sm:text-sm text-[#252A42] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5141C9]/20 focus:border-[#5141C9] transition-all"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <span className="text-xs font-semibold text-[#777B8C]">Round Updates: {clients.length} Clients</span>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#E8EAF2] bg-[#F5F6FC]">
                  <th className="py-3.5 px-6 text-xs font-semibold text-[#777B8C] uppercase tracking-wider">Client ID</th>
                  <th className="py-3.5 px-6 text-xs font-semibold text-[#777B8C] uppercase tracking-wider">Local Loss</th>
                  <th className="py-3.5 px-6 text-xs font-semibold text-[#777B8C] uppercase tracking-wider">Local Accuracy</th>
                  <th className="py-3.5 px-6 text-xs font-semibold text-[#777B8C] uppercase tracking-wider">Data Samples</th>
                  <th className="py-3.5 px-6 text-xs font-semibold text-[#777B8C] uppercase tracking-wider">Training Status</th>
                  <th className="py-3.5 px-6 text-xs font-semibold text-[#777B8C] uppercase tracking-wider text-right">Synchronization Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAF2]">
                {filteredClients.map((c, i) => (
                  <tr key={i} className="hover:bg-[#F5F6FC]/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#5141C9] flex items-center justify-center font-bold text-xs">
                          {c.client_id}
                        </div>
                        <div>
                          <span className="text-sm font-bold text-[#252A42] block">Client {c.client_id}</span>
                          <span className="text-[11px] text-[#777B8C]">Ad-hoc Local Learner</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm font-mono font-bold text-[#252A42]">
                      {typeof c.local_loss === 'number' ? c.local_loss.toFixed(4) : 'N/A'}
                    </td>
                    <td className="py-4 px-6 text-sm font-mono font-bold text-[#0D824B]">
                      {typeof c.local_accuracy === 'number' ? c.local_accuracy.toFixed(4) : 'N/A'}
                    </td>
                    <td className="py-4 px-6 text-sm font-medium text-[#252A42]">
                      <span className="px-2.5 py-1 rounded-md bg-[#F5F6FC] border border-[#E8EAF2] text-xs font-bold font-mono">
                        {c.samples || 0} samples
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F7EF] border border-[#B7EBD0] text-xs font-semibold text-[#0D824B]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0D824B]"></span>
                        Completed
                      </div>
                    </td>
                    <td className="py-4 px-6 text-xs font-medium text-[#777B8C] text-right font-mono">
                      {lastRefresh ? lastRefresh.toLocaleTimeString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="p-4 px-6 border-t border-[#E8EAF2] flex items-center justify-between bg-white">
            <p className="text-xs font-medium text-[#777B8C]">
              Showing <span className="font-bold text-[#252A42]">1-{filteredClients.length}</span> of <span className="font-bold text-[#252A42]">{clients.length}</span> clients
            </p>
          </div>

        </div>
      )}
    </div>
  );
};

export default FederatedLearning;
