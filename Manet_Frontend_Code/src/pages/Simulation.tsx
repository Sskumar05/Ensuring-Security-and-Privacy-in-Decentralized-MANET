import React, { useState, useEffect } from 'react';
import { PlayCircle, AlertCircle, CheckCircle2, X, Settings, ShieldAlert, ShieldCheck, Zap, Info, ArrowRight, Layers } from 'lucide-react';
import { runSimulation } from '../services/apiService';
import { useSimulation } from '../context/SimulationContext';

const Simulation = () => {
  const savedConfig = (() => {
    try {
      const saved = localStorage.getItem('lastSimulationConfig');
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  })();

  const [nnodes, setNnodes] = useState<number | ''>(() =>
    typeof savedConfig?.nnodes === 'number' && !Number.isNaN(savedConfig.nnodes) ? savedConfig.nnodes : 8
  );
  const [attackEnabled, setAttackEnabled] = useState(savedConfig?.attackEnabled ?? true);
  const [malicious, setMalicious] = useState(savedConfig?.malicious ?? "2,3");
  const [sourceNode, setSourceNode] = useState<number | ''>(() =>
    typeof savedConfig?.sourceNode === 'number' && !Number.isNaN(savedConfig.sourceNode) ? savedConfig.sourceNode : 0
  );
  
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
    if (nnodes === '' || Number.isNaN(nnodes) || nnodes <= 0) {
      setError("Nodes must be greater than 0");
      return;
    }
    if (sourceNode === '' || Number.isNaN(sourceNode) || sourceNode < 0) {
      setError("Source node must be 0 or greater");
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

  const maliciousNodesParsed = malicious.split(',').map(n => n.trim()).filter(Boolean);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252A42] tracking-tight">Simulation Control Console</h1>
          <p className="text-[#777B8C] mt-1 text-sm font-normal">Configure network parameters, define attack vectors, and trigger full NS-3 physical simulation pipeline</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8EAF2] text-xs font-semibold text-[#252A42] shadow-xs">
            <span className={`w-2 h-2 rounded-full ${loading ? 'bg-[#5141C9] animate-ping' : status?.status === 'completed' ? 'bg-[#0D824B]' : 'bg-[#777B8C]'}`}></span>
            <span>{loading ? 'Executing Engine...' : status?.status === 'completed' ? 'Engine Ready' : 'Standby'}</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Responsive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Form: Parameters & Controls (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleRun} className="space-y-6">
            
            {/* Section 1: Network Parameters */}
            <div className="bg-white p-6 sm:p-7 rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2]">
              <div className="flex items-center gap-3.5 mb-6 pb-4 border-b border-[#E8EAF2]">
                <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2.5 rounded-xl text-[#5141C9]">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#252A42]">Network Topology Dimensions</h2>
                  <p className="text-xs text-[#777B8C]">Define total node density and communication endpoints</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Number of Nodes</label>
                  <input 
                    type="number" 
                    value={nnodes ?? ''} 
                    onChange={e => {
                      const val = e.target.value;
                      if (val === '') {
                        setNnodes('');
                      } else {
                        const parsed = parseInt(val, 10);
                        setNnodes(Number.isNaN(parsed) ? '' : parsed);
                      }
                    }} 
                    className="w-full border border-[#E8EAF2] rounded-xl p-3 bg-[#F5F6FC] text-[#252A42] focus:bg-white focus:ring-2 focus:ring-[#5141C9]/20 focus:border-[#5141C9] transition-all outline-none font-medium text-sm" 
                    min="2" 
                    required 
                  />
                  <p className="text-[11px] text-[#777B8C] mt-1.5 font-medium">Total simulated ad-hoc nodes across 1000m × 1000m area.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Source Node ID</label>
                  <input 
                    type="number" 
                    value={sourceNode ?? ''} 
                    onChange={e => {
                      const val = e.target.value;
                      if (val === '') {
                        setSourceNode('');
                      } else {
                        const parsed = parseInt(val, 10);
                        setSourceNode(Number.isNaN(parsed) ? '' : parsed);
                      }
                    }} 
                    className="w-full border border-[#E8EAF2] rounded-xl p-3 bg-[#F5F6FC] text-[#252A42] focus:bg-white focus:ring-2 focus:ring-[#5141C9]/20 focus:border-[#5141C9] transition-all outline-none font-medium text-sm" 
                    min="0" 
                    required 
                  />
                  <p className="text-[11px] text-[#777B8C] mt-1.5 font-medium">Origin node sending CBR packets (Destination is Node {typeof nnodes === 'number' && !Number.isNaN(nnodes) ? Math.max(1, nnodes - 1) : 1}).</p>
                </div>
              </div>
            </div>

            {/* Section 2: Attack Injection Configuration */}
            <div className="bg-white p-6 sm:p-7 rounded-2xl shadow-[0_2px_12px_rgba(37,42,66,0.03)] border border-[#E8EAF2]">
              <div className="flex items-center gap-3.5 mb-6 pb-4 border-b border-[#E8EAF2]">
                <div className="bg-[#FFF4DF] border border-[#FFE0A3] p-2.5 rounded-xl text-[#B45309]">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#252A42]">Security & Threat Injection</h2>
                  <p className="text-xs text-[#777B8C]">Configure Blackhole packet drop behaviors across selected nodes</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Attack Mode</label>
                  <select 
                    value={attackEnabled ? "true" : "false"} 
                    onChange={e => setAttackEnabled(e.target.value === "true")}
                    className="w-full border border-[#E8EAF2] rounded-xl p-3 bg-[#F5F6FC] text-[#252A42] focus:bg-white focus:ring-2 focus:ring-[#5141C9]/20 focus:border-[#5141C9] transition-all outline-none font-medium text-sm cursor-pointer"
                  >
                    <option value="true">Active Attack (Inject Blackhole Behavior)</option>
                    <option value="false">Baseline Clean (Zero Malicious Nodes)</option>
                  </select>
                  <p className="text-[11px] text-[#777B8C] mt-1.5 font-medium">When enabled, designated nodes discard forwarding packets.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#777B8C] uppercase tracking-wider mb-2">Malicious Node IDs (CSV)</label>
                  <input 
                    type="text" 
                    value={malicious} 
                    onChange={e => setMalicious(e.target.value)} 
                    disabled={!attackEnabled} 
                    className={`w-full border border-[#E8EAF2] rounded-xl p-3 outline-none focus:ring-2 focus:ring-[#5141C9]/20 focus:border-[#5141C9] transition-all text-sm font-medium ${!attackEnabled ? 'bg-[#F5F6FC] text-[#9CA3AF] cursor-not-allowed' : 'bg-[#F5F6FC] text-[#252A42] focus:bg-white'}`} 
                    placeholder="e.g. 2,3" 
                  />
                  <p className="text-[11px] text-[#777B8C] mt-1.5 font-medium">Comma-separated node indices targeted for compromise.</p>
                </div>
              </div>
            </div>

            {/* Execution Trigger Card */}
            <div className="bg-white p-6 rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-3.5">
                <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-3 rounded-xl text-[#5141C9]">
                  <Zap className="w-5 h-5 fill-[#5141C9]" />
                </div>
                <div>
                  <h3 className="font-bold text-[#252A42] text-sm sm:text-base">Ready for NS-3 Physical Simulation</h3>
                  <p className="text-xs text-[#777B8C] mt-0.5">Launches C++ discrete-event engine and transfers trace logs to PyTorch LSTM.</p>
                </div>
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className={`flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold text-sm shadow-md transition-all cursor-pointer shrink-0 ${
                  loading ? 'bg-[#7C6ED8] cursor-not-allowed' : 'bg-[#5141C9] hover:bg-[#4334AF] shadow-[#5141C9]/25 active:scale-[0.98]'
                }`}
              >
                {loading ? <div className="w-4 h-4 border-2 border-white/80 border-t-transparent rounded-full animate-spin"></div> : <PlayCircle className="w-5 h-5" />}
                <span>{loading ? 'Executing Engine...' : 'Run Simulation'}</span>
              </button>
            </div>

          </form>

          {error && (
            <div className="bg-[#FCEAEC] border border-[#F8BCC3] p-5 rounded-2xl flex items-center shadow-xs">
              <AlertCircle className="h-5 w-5 text-[#D92D41] shrink-0" />
              <div className="ml-3.5">
                <h3 className="text-sm font-bold text-[#D92D41]">Simulation Execution Failed</h3>
                <p className="text-xs text-[#D92D41] mt-0.5">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Info: Architecture & Live Config Snapshot (1 Col) */}
        <div className="space-y-6">
          
          {/* Live Parameter Snapshot Card */}
          <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E8EAF2] flex items-center gap-2.5">
              <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-lg text-[#5141C9]">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#252A42]">Configuration Snapshot</h3>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex justify-between items-center text-sm py-1.5 border-b border-[#E8EAF2]/60">
                <span className="text-[#777B8C] font-medium">Node Count</span>
                <span className="font-bold text-[#252A42] font-mono">{nnodes} nodes</span>
              </div>
              <div className="flex justify-between items-center text-sm py-1.5 border-b border-[#E8EAF2]/60">
                <span className="text-[#777B8C] font-medium">Traffic Endpoints</span>
                <span className="font-bold text-[#5141C9] font-mono">Node {sourceNode} → Node {Math.max(1, nnodes - 1)}</span>
              </div>
              <div className="flex justify-between items-center text-sm py-1.5 border-b border-[#E8EAF2]/60">
                <span className="text-[#777B8C] font-medium">Attack Simulation</span>
                <span className={`font-bold ${attackEnabled ? "text-[#D92D41]" : "text-[#0D824B]"}`}>
                  {attackEnabled ? "Active (Blackhole)" : "Clean (No Attack)"}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm py-1.5">
                <span className="text-[#777B8C] font-medium">Compromised Nodes</span>
                <div className="flex items-center gap-1 flex-wrap justify-end">
                  {attackEnabled && maliciousNodesParsed.length > 0 ? (
                    maliciousNodesParsed.map(m => (
                      <span key={m} className="px-2 py-0.5 rounded bg-[#FCEAEC] border border-[#F8BCC3] text-[#D92D41] text-xs font-bold font-mono">
                        Node {m}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs font-semibold text-[#777B8C]">None</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Engine Workflow Guide Card */}
          <div className="bg-white rounded-2xl border border-[#E8EAF2] shadow-[0_2px_12px_rgba(37,42,66,0.03)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E8EAF2] flex items-center gap-2.5">
              <div className="bg-[#EEF2FF] border border-[#E0E7FF] p-2 rounded-lg text-[#5141C9]">
                <Info className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#252A42]">Execution Workflow</h3>
            </div>
            <div className="p-5 space-y-3.5 text-xs text-[#777B8C]">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EEF2FF] text-[#5141C9] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">1</span>
                <div>
                  <p className="font-bold text-[#252A42]">NS-3 Discrete-Event Run</p>
                  <p className="mt-0.5">Executes mobility, Wi-Fi 802.11b MAC, and AODV routing protocol.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EEF2FF] text-[#5141C9] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">2</span>
                <div>
                  <p className="font-bold text-[#252A42]">Network Trace Extraction</p>
                  <p className="mt-0.5">Parses packet transmission, forward, and drop rates into normalized window tensors.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EEF2FF] text-[#5141C9] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">3</span>
                <div>
                  <p className="font-bold text-[#252A42]">PyTorch LSTM Trust Inference</p>
                  <p className="mt-0.5">Evaluates dynamic trust scores across nodes and isolates identified attackers.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EEF2FF] text-[#5141C9] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">4</span>
                <div>
                  <p className="font-bold text-[#252A42]">Geographic Route Recovery</p>
                  <p className="mt-0.5">Computes secure path avoiding compromised nodes using LAR Request Zones.</p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Result Modal */}
      {result && showResultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171B35]/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E8EAF2] w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200 relative">
            
            <button 
              onClick={() => setShowResultModal(false)}
              className="absolute top-4 right-4 text-[#777B8C] hover:text-[#252A42] hover:bg-[#F5F6FC] p-2 rounded-xl transition-colors z-10 cursor-pointer"
              type="button"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="bg-[#E6F7EF] pt-9 pb-5 px-6 flex flex-col items-center text-center border-b border-[#B7EBD0]">
              <div className="bg-white p-3 rounded-2xl mb-3 shadow-sm border border-[#B7EBD0] text-[#0D824B]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-[#252A42] mb-0.5">Simulation Completed</h3>
              <p className="text-xs text-[#0D824B] font-medium">NS-3 execution completed with valid trace logs.</p>
            </div>

            <div className="p-6 bg-white">
              <div className="bg-[#F5F6FC] rounded-xl p-4 border border-[#E8EAF2] mb-6 flex flex-col items-center text-center">
                <span className="text-[11px] font-semibold text-[#777B8C] uppercase tracking-wider block mb-1">Execution Run ID</span>
                <span className="font-mono text-[#252A42] text-sm font-bold break-all">{result.run_id || 'Success'}</span>
              </div>
              
              <button 
                onClick={() => setShowResultModal(false)}
                type="button"
                className="w-full py-3 bg-[#5141C9] hover:bg-[#4334AF] text-white font-semibold text-sm rounded-xl shadow-md shadow-[#5141C9]/20 transition-all active:scale-[0.98] cursor-pointer"
              >
                View Dashboard Results
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Simulation;
