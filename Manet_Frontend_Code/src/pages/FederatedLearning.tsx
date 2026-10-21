import React, { useState, useEffect } from 'react';
import { Database, Network, Users, RefreshCw, ShieldCheck, BarChart3, Presentation, Clock } from 'lucide-react';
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

  if (loading && !status) return <div className="p-10 text-slate-500">Loading FL Data...</div>;
  
  if (!status || status.status === 'unknown' || error) {
    return (
      <div className="p-10 text-center max-w-2xl mx-auto mt-20">
        <Database className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-800">Federated Learning Proof-of-Concept</h2>
        <p className="text-slate-500 mt-2">No FL data available. Run a simulation that generates FL metrics to view privacy-preserving federated learning simulation results.</p>
      </div>
    );
  }

  const finalAccuracy = rounds.length > 0 ? rounds[rounds.length - 1].global_accuracy : 0;
  const finalLoss = rounds.length > 0 ? rounds[rounds.length - 1].global_loss : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Database className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Federated Learning</h1>
            <p className="text-slate-500 font-medium">Privacy-Preserving Federated Learning Simulation</p>
          </div>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          {lastRefresh && (
            <div className="hidden sm:flex flex-col items-end text-xs text-slate-400 font-medium">
              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Last Updated</span>
              <span className="text-slate-600">{lastRefresh.toLocaleString()}</span>
            </div>
          )}
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-blue-600 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Top Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Global Model Status */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center h-full">
          <div className="flex items-center gap-4">
            <div className="bg-blue-50 border border-blue-100 p-3.5 rounded-2xl">
              <Network className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Global Model Status</p>
              <p className="text-xl font-black tracking-tight text-slate-800 capitalize">{status.status}</p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Global model aggregation finished</p>
            </div>
          </div>
        </div>
        
        {/* Clients */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center h-full">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-50 border border-emerald-100 p-3.5 rounded-2xl">
              <Users className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Clients</p>
              <p className="text-xl font-black tracking-tight text-slate-800">{status.clients || 0}</p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Active clients in training</p>
            </div>
          </div>
        </div>

        {/* Training Rounds */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center h-full">
          <div className="flex items-center gap-4">
            <div className="bg-purple-50 border border-purple-100 p-3.5 rounded-2xl">
              <RefreshCw className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Training Rounds</p>
              <p className="text-xl font-black tracking-tight text-slate-800">{status.rounds || 0}</p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Total aggregation rounds</p>
            </div>
          </div>
        </div>

        {/* Aggregation Method */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center h-full">
          <div className="flex items-center gap-4">
            <div className="bg-amber-50 border border-amber-100 p-3.5 rounded-2xl">
              <ShieldCheck className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Aggregation Method</p>
              <p className="text-xl font-black tracking-tight text-slate-800">FedAvg</p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Federated Averaging</p>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Grid Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {rounds.length > 0 && <FLTrainingProgress rounds={rounds} />}

        {/* Federated Learning Summary Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 self-start">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-50 border border-blue-100 p-2 rounded-xl">
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Federated Learning Summary</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-slate-50">
              <span className="text-sm text-slate-500 font-medium">Total Clients</span>
              <span className="text-sm font-bold text-slate-800">{status.clients || 0}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-50">
              <span className="text-sm text-slate-500 font-medium">Global Rounds</span>
              <span className="text-sm font-bold text-slate-800">{status.rounds || 0}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-50">
              <span className="text-sm text-slate-500 font-medium">Final Accuracy</span>
              <span className="text-sm font-bold text-slate-800">{(finalAccuracy).toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-50">
              <span className="text-sm text-slate-500 font-medium">Final Loss</span>
              <span className="text-sm font-bold text-slate-800">{(finalLoss).toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-50">
              <span className="text-sm text-slate-500 font-medium">Aggregation Method</span>
              <span className="text-sm font-bold text-slate-800">FedAvg</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-50">
              <span className="text-sm text-slate-500 font-medium">Privacy Mechanism</span>
              <span className="text-sm font-bold text-slate-800">Enabled</span>
            </div>
            <div className="flex items-center justify-between py-2 pt-3">
              <span className="text-sm text-slate-500 font-medium">Training Status</span>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-bold capitalize">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                {status.status}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Client Table */}
      {clients.length > 0 && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-slate-50 border border-slate-100 p-2 rounded-xl">
              <Presentation className="w-5 h-5 text-slate-600" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Latest Round Client Updates</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider px-2">Client ID</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider px-2">Loss</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider px-2">Accuracy</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider px-2">Data Samples</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider px-2">Status</th>
                  <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-wider px-2">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {clients.map((c, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span className="text-sm font-bold text-slate-800">Client {c.client_id}</span>
                      </div>
                    </td>
                    <td className="py-4 px-2 text-sm font-medium text-slate-600">
                      {typeof c.local_loss === 'number' ? c.local_loss.toFixed(3) : 'N/A'}
                    </td>
                    <td className="py-4 px-2 text-sm font-medium text-slate-600">
                      {typeof c.local_accuracy === 'number' ? c.local_accuracy.toFixed(3) : 'N/A'}
                    </td>
                    <td className="py-4 px-2 text-sm font-medium text-slate-600">
                      {c.samples || 0}
                    </td>
                    <td className="py-4 px-2">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                        Completed
                      </div>
                    </td>
                    <td className="py-4 px-2 text-xs font-medium text-slate-400">
                      {lastRefresh ? lastRefresh.toLocaleString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FederatedLearning;
