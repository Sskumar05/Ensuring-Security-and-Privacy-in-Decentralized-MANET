import React, { useState, useEffect } from 'react';
import { PlayCircle, AlertCircle, CheckCircle2, X, Settings, ShieldCheck, Zap } from 'lucide-react';
import { runSimulation } from '../services/apiService';
import { useSimulation } from '../context/SimulationContext';

const Simulation = () => {
  const savedConfig = (() => {
    try {
      const saved = localStorage.getItem('lastSimulationConfig');
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  })();

  const [nnodes, setNnodes] = useState(savedConfig?.nnodes ?? 8);
  const [attackEnabled, setAttackEnabled] = useState(savedConfig?.attackEnabled ?? true);
  const [malicious, setMalicious] = useState(savedConfig?.malicious ?? "2,3");
  const [sourceNode, setSourceNode] = useState(savedConfig?.sourceNode ?? 0);
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(() => {
    const saved = localStorage.getItem('lastSimulationResult');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null;
  });
  const [error, setError] = useState<string | null>(null);
  const [showResultModal, setShowResultModal] = useState<boolean>(() => {
    const saved = localStorage.getItem('lastSimulationResult');
    return !!saved;
  });

  useEffect(() => {
    if (result) setShowResultModal(true);
  }, [result]);

  useEffect(() => {
    if (result) {
      localStorage.setItem('lastSimulationResult', JSON.stringify(result));
    } else {
      localStorage.removeItem('lastSimulationResult');
    }
  }, [result]);
  
  const { status, clearState, startPollingStatus } = useSimulation();

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nnodes <= 0) {
      setError("Nodes must be greater than 0");
      return;
    }
    
    setLoading(true);
    setError(null);
    setResult(null);
    clearState();
    
    const maliciousNodesList = malicious.split(',')
      .map(n => parseInt(n.trim()))
      .filter(n => !isNaN(n));
      
    try {
      const res = await runSimulation(
        nnodes, 
        attackEnabled, 
        maliciousNodesList, 
        sourceNode, 
        nnodes - 1 // Default destination to last node
      );
      
      localStorage.setItem('lastSimulationConfig', JSON.stringify({
        nnodes,
        attackEnabled,
        malicious,
        sourceNode
      }));
      
      setResult(res);
      startPollingStatus();
    } catch (err: any) {
      setError(err.message || "Failed to run simulation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-10">
      <div className="text-center">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Simulation Control</h1>
        <p className="text-slate-500 mt-2 font-medium">Configure and execute the MANET security simulation</p>
      </div>

      <div className="bg-white p-6 md:p-10 rounded-[2rem] shadow-[0_4px_24px_-4px_rgba(0,0,0,0.02)] border border-slate-100">
        <form onSubmit={handleRun} className="space-y-8">
          
          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
                <Settings className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Network Configuration</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-[3.25rem]">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Number of Nodes</label>
                <input type="number" value={nnodes} onChange={e => setNnodes(parseInt(e.target.value))} className="w-full border border-slate-200 rounded-xl p-3.5 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none" min="2" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Source Node</label>
                <input type="number" value={sourceNode} onChange={e => setSourceNode(parseInt(e.target.value))} className="w-full border border-slate-200 rounded-xl p-3.5 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none" min="0" required />
              </div>
            </div>
          </div>

          <div className="w-full h-px bg-slate-50 my-8"></div>

          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Attack Configuration</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-[3.25rem]">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Attack Enabled</label>
                <select 
                  value={attackEnabled ? "true" : "false"} 
                  onChange={e => setAttackEnabled(e.target.value === "true")}
                  className="w-full border border-slate-200 rounded-xl p-3.5 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Malicious Nodes (CSV)</label>
                <input type="text" value={malicious} onChange={e => setMalicious(e.target.value)} disabled={!attackEnabled} className={`w-full border border-slate-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${!attackEnabled ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : 'bg-white text-slate-800'}`} placeholder="e.g. 2,3" />
              </div>
            </div>
          </div>
          
          <div className="mt-8 bg-blue-50/50 border border-blue-100/50 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl text-blue-500 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)]">
                <Zap className="w-6 h-6 fill-current" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Simulation Ready</h3>
                <p className="text-sm text-slate-500 mt-0.5">Configure parameters and start the NS-3 simulation.</p>
              </div>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className={`flex items-center gap-2 px-8 py-3.5 rounded-xl text-white font-bold tracking-wide shadow-lg transition-all ${loading ? 'bg-indigo-400 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 hover:shadow-indigo-500/25 active:scale-[0.98]'}`}
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/80 border-t-transparent rounded-full animate-spin"></div> : <PlayCircle className="w-5 h-5" />}
              {loading ? 'Running...' : 'Run Simulation'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 p-5 rounded-2xl flex items-center shadow-sm">
          <AlertCircle className="h-6 w-6 text-red-500 shrink-0" />
          <div className="ml-4">
            <h3 className="text-sm font-bold text-red-800">Simulation Failed</h3>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      {result && showResultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-[22px] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] border border-slate-100 w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200 relative">
            
            <button 
              onClick={() => setShowResultModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 hover:bg-slate-100/80 p-2 rounded-full transition-colors z-10"
              type="button"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="bg-emerald-50/40 pt-10 pb-6 px-8 flex flex-col items-center text-center border-b border-emerald-50/50">
              <div className="bg-emerald-100/80 p-4 rounded-full mb-5 shadow-sm border border-emerald-200/50">
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-1">Simulation Completed</h3>
              <p className="text-sm text-slate-500">Your simulation ran successfully.</p>
            </div>

            <div className="p-8 bg-white">
              <div className="bg-slate-50/80 rounded-[18px] p-5 border border-slate-100 mb-8 flex flex-col items-center text-center">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Run ID</span>
                <span className="font-mono text-slate-800 text-[15px] font-medium break-all">{result.run_id || 'Success'}</span>
              </div>
              
              <button 
                onClick={() => setShowResultModal(false)}
                type="button"
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-full shadow-sm hover:shadow-md hover:shadow-emerald-500/20 transition-all active:scale-[0.98]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {status && !result && !error && status.status !== 'idle' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${status.status === 'running' ? 'bg-amber-100 text-amber-600 animate-pulse' : 'bg-emerald-100 text-emerald-600'}`}>
              {status.status === 'running' ? <PlayCircle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Backend Status</h3>
              <p className="text-slate-500 text-sm mt-1">Simulation is currently <span className="font-semibold text-slate-700 capitalize">{status.status}</span>.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Simulation;
